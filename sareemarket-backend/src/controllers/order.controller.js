const mongoose = require('mongoose');
const Order = mongoose.model('Order');
const Cart = mongoose.model('Cart');
const Product = mongoose.model('Product');
const Shop = mongoose.model('Shop');
const Wallet = mongoose.model('Wallet');
const Notification = mongoose.model('Notification');
const logger = require('../utils/logger');

// @desc    Get user's orders
// @route   GET /api/orders
// @access  Private
exports.getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const orders = await Order.getUserOrders(req.user.id, { page, limit, status });
    const total = await Order.countDocuments({ user: req.user.id });

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get orders error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product', 'name images slug')
      .populate('items.shop', 'name slug owner')   // ← include owner for seller auth check
      .populate('user', 'name email phone')
      .populate('shipments');

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    // Check if user owns this order or is admin/seller
    const isOwner = order.user._id.toString() === req.user.id;

    // seller check: the logged-in user owns any shop that has an item in this order
    const isSeller = req.user.role === 'seller' || req.user.role === 'admin' ||
      order.items.some(item =>
        item.shop && item.shop.owner?.toString() === req.user.id
      );

    if (!isOwner && !isSeller && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this order'
      });
    }

    res.json({
      success: true,
      data: { order }
    });
  } catch (error) {
    logger.error(`Get order error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Track order public
// @route   GET /api/orders/:id/track
// @access  Public
exports.trackOrder = async (req, res) => {
  try {
    const idOrOrderNumber = req.params.id;

    let query = {};
    if (mongoose.Types.ObjectId.isValid(idOrOrderNumber)) {
      query = { _id: idOrOrderNumber };
    } else {
      query = { orderNumber: idOrOrderNumber };
    }

    const order = await Order.findOne(query)
      .populate('items.product', 'name images slug')
      .populate('items.shop', 'name slug');
    // .populate('shippingAddress'); // Usually embedded, check model

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found with the provided details'
      });
    }

    // Return limited public info for tracking (security best practice)
    res.json({
      success: true,
      data: {
        _id: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        createdAt: order.createdAt,
        total: order.total,
        paymentStatus: order.payments?.[0]?.status || 'pending',
        shippingAddress: {
          name: order.shippingAddress?.name,
          city: order.shippingAddress?.city,
          addressLine1: order.shippingAddress?.addressLine1
        },
        items: order.items.map(item => ({
          _id: item._id,
          product: item.product,
          quantity: item.quantity,
          price: item.price,
          total: item.total
        })),
        timeline: order.timeline
      }
    });
  } catch (error) {
    logger.error(`Track order error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while tracking order'
    });
  }
};

// @desc    Create order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, billingAddress, paymentMethod, couponCode } = req.body;

    // Validate items and calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product || product.status !== 'active') {
        return res.status(400).json({
          success: false,
          error: `Product not found or inactive: ${item.product}`
        });
      }

      const variant = product.variants?.find(v => v.sku === item.variant?.sku);
      const price = variant ? variant.price : product.basePrice;
      const total = price * item.quantity;

      orderItems.push({
        product: product._id,
        variant: variant ? {
          sku: variant.sku,
          name: variant.name,
          options: Array.isArray(variant.options) ? variant.options : []
        } : undefined,
        quantity: item.quantity,
        price,
        total,
        tax: total * ((product.gstRate || 5) / 100),
        shop: product.shop
      });

      subtotal += total;
    }

    // Calculate discount if coupon applied
    let discount = 0;
    let appliedCoupon = null;
    if (couponCode) {
      const { Offer } = require('../models');
      const validation = await Offer.validateCode(couponCode, req.user.id, subtotal, orderItems);

      if (validation.valid) {
        discount = await validation.offer.apply(req.user.id, subtotal);
        appliedCoupon = {
          offer: validation.offer._id,
          name: validation.offer.name,
          code: validation.offer.code,
          discount,
          type: validation.offer.type
        };
        await validation.offer.incrementUsage(req.user.id);
      }
    }

    // Calculate tax and shipping
    const tax = orderItems.reduce((sum, item) => sum + item.tax, 0);
    const shipping = subtotal - discount >= 999 ? 0 : 99;
    const total = subtotal - discount + tax + shipping;

    // Create order
    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      subtotal,
      discount,
      tax,
      shipping,
      total,
      offersApplied: appliedCoupon ? [appliedCoupon] : [],
      timeline: [{
        status: 'order_placed',
        description: 'Order placed successfully',
        timestamp: new Date()
      }]
    });

    // Create payment record
    order.payments.push({
      method: paymentMethod,
      amount: total,
      status: paymentMethod === 'cod' ? 'pending' : 'pending'
    });
    await order.save();

    // Update product inventory
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (product.variants && item.variant?.sku) {
        const variant = product.variants.find(v => v.sku === item.variant.sku);
        if (variant) {
          variant.inventory.quantity -= item.quantity;
          variant.inventory.available = variant.inventory.quantity - variant.inventory.reserved;
        }
      } else {
        product.inventory.quantity -= item.quantity;
        product.inventory.available = product.inventory.quantity - product.inventory.reserved;
      }
      await product.save();
    }

    // Clear cart if items were from cart
    const cart = await Cart.findOne({ user: req.user.id });
    if (cart) {
      cart.items = cart.items.filter(cartItem =>
        !items.some(item => item.product === cartItem.product.toString())
      );
      await cart.save();
    }

    // Send notifications
    await Notification.createNotification({
      user: req.user.id,
      type: 'order',
      title: 'Order Placed Successfully',
      message: `Your order #${order.orderNumber} has been placed`,
      data: { orderId: order._id, orderNumber: order.orderNumber },
      actionUrl: `/orders/${order._id}`
    });

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: { order }
    });
  } catch (error) {
    logger.error(`Create order error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private
exports.updateStatus = async (req, res) => {
  try {
    const { status, description } = req.body;

    const order = await Order.findById(req.params.id)
      .populate('items.shop', 'name owner');   // ← populate owner for auth check

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    // Check authorization — seller role or shop owner
    const isSeller = req.user.role === 'seller' || req.user.role === 'admin' ||
      order.items.some(item =>
        item.shop && item.shop.owner?.toString() === req.user.id
      );

    if (!isSeller && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this order'
      });
    }

    await order.updateStatus(status, description || `Order ${status}`);

    // Notify customer
    await Notification.createNotification({
      user: order.user,
      type: 'order',
      title: 'Order Status Updated',
      message: `Your order #${order.orderNumber} is now ${status}`,
      data: { orderId: order._id, status },
      actionUrl: `/orders/${order._id}`
    });

    res.json({
      success: true,
      message: 'Order status updated',
      data: { order }
    });
  } catch (error) {
    logger.error(`Update order status error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res) => {
  try {
    const { reason } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    // Check if order can be cancelled
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        error: 'Order cannot be cancelled at this stage'
      });
    }

    order.status = 'cancelled';
    order.cancelledAt = new Date();
    order.cancelledBy = req.user.id;
    order.cancellationReason = reason;
    order.timeline.push({
      status: 'cancelled',
      description: `Order cancelled: ${reason}`,
      timestamp: new Date()
    });
    await order.save();

    // Restore inventory
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product) {
        if (product.variants && item.variant?.sku) {
          const variant = product.variants.find(v => v.sku === item.variant.sku);
          if (variant) {
            variant.inventory.quantity += item.quantity;
            variant.inventory.available = variant.inventory.quantity - variant.inventory.reserved;
          }
        } else {
          product.inventory.quantity += item.quantity;
          product.inventory.available = product.inventory.quantity - product.inventory.reserved;
        }
        await product.save();
      }
    }

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: { order }
    });
  } catch (error) {
    logger.error(`Cancel order error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Add tracking info
// @route   POST /api/orders/:id/tracking
// @access  Private
exports.addTracking = async (req, res) => {
  try {
    const { carrier, trackingNumber, items } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    const trackingUrl = `https://${carrier.toLowerCase()}.com/track/${trackingNumber}`;

    order.shipments.push({
      carrier,
      trackingNumber,
      trackingUrl,
      items: items || order.items.map(i => i._id.toString()),
      status: 'label_created',
      shippedAt: new Date()
    });

    order.status = 'shipped';
    order.timeline.push({
      status: 'shipped',
      description: `Order shipped via ${carrier}. Tracking: ${trackingNumber}`,
      timestamp: new Date()
    });

    await order.save();

    // Notify customer
    await Notification.createNotification({
      user: order.user,
      type: 'shipment',
      title: 'Order Shipped',
      message: `Your order #${order.orderNumber} has been shipped`,
      data: { orderId: order._id, trackingNumber, carrier },
      actionUrl: `/orders/${order._id}`
    });

    res.json({
      success: true,
      message: 'Tracking information added',
      data: { order }
    });
  } catch (error) {
    logger.error(`Add tracking error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get order stats (admin)
// @route   GET /api/orders/stats
// @access  Private/Admin
exports.getOrderStats = async (req, res) => {
  try {
    const stats = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          processingOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'processing'] }, 1, 0] }
          },
          shippedOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'shipped'] }, 1, 0] }
          },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
          },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          }
        }
      }
    ]);

    res.json({
      success: true,
      data: { stats: stats[0] || {} }
    });
  } catch (error) {
    logger.error(`Get order stats error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
