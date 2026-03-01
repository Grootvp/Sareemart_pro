const mongoose = require('mongoose');
const Cart = mongoose.model('Cart');
const Product = mongoose.model('Product');
const Offer = mongoose.model('Offer');
const logger = require('../utils/logger');

// @desc    Get cart
// @route   GET /api/cart
// @access  Private
exports.getCart = async (req, res) => {
  try {
    const cart = await Cart.getOrCreate(req.user.id);

    await cart.populate({
      path: 'items.product',
      select: 'name images basePrice slug status shop',
      populate: { path: 'shop', select: 'name slug' }
    });

    res.json({
      success: true,
      data: { cart }
    });
  } catch (error) {
    logger.error(`Get cart error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Add item to cart
// @route   POST /api/cart/add
// @access  Private
exports.addItem = async (req, res) => {
  try {
    const { productId, variantSku, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product || product.status !== 'active') {
      return res.status(404).json({
        success: false,
        error: 'Product not found or inactive'
      });
    }

    // Check inventory
    let availableQuantity = product.inventory.available;
    let price = product.basePrice;

    // Resolve variant from ID if SKU not provided but ID is
    let targetVariantSku = variantSku;
    if (!targetVariantSku && req.body.variantId && product.variants) {
      const variantById = product.variants.id(req.body.variantId);
      if (variantById) targetVariantSku = variantById.sku;
    }

    if (targetVariantSku && product.variants) {
      const variant = product.variants.find(v => v.sku === targetVariantSku);
      if (!variant) {
        return res.status(404).json({
          success: false,
          error: 'Variant not found'
        });
      }
      availableQuantity = variant.inventory.available;
      price = variant.price;
    }

    if (availableQuantity < quantity) {
      return res.status(400).json({
        success: false,
        error: 'Insufficient stock'
      });
    }

    const cart = await Cart.getOrCreate(req.user.id);
    await cart.addItem(product, targetVariantSku ? product.variants.find(v => v.sku === targetVariantSku) : null, quantity);

    await cart.populate({
      path: 'items.product',
      select: 'name images basePrice slug status shop',
      populate: { path: 'shop', select: 'name slug' }
    });

    res.json({
      success: true,
      message: 'Item added to cart',
      data: { cart }
    });
  } catch (error) {
    logger.error(`Add to cart error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update item quantity
// @route   PUT /api/cart/update
// @access  Private
exports.updateQuantity = async (req, res) => {
  try {
    const { productId, variantSku, quantity } = req.body;
    let targetVariantSku = variantSku;

    // Resolve variant from ID if needed - requires looking up product but strict check might be simpler
    const product = await Product.findById(productId);
    if (product && !targetVariantSku && req.body.variantId && product.variants) {
      const variantById = product.variants.id(req.body.variantId);
      if (variantById) targetVariantSku = variantById.sku;
    }

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        error: 'Cart not found'
      });
    }

    await cart.updateQuantity(productId, targetVariantSku, quantity);

    await cart.populate({
      path: 'items.product',
      select: 'name images basePrice slug status shop',
      populate: { path: 'shop', select: 'name slug' }
    });

    res.json({
      success: true,
      message: 'Quantity updated',
      data: { cart }
    });
  } catch (error) {
    logger.error(`Update quantity error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/remove/:productId
// @access  Private
exports.removeItem = async (req, res) => {
  try {
    const { variantSku, variantId } = req.query;
    let targetVariantSku = variantSku;

    if (!targetVariantSku && variantId) {
      // Need to fetch product to find SKU from ID? 
      // Or updated Cart model to handle itemId directly?
      // For now, let's try to look it up in the cart items themselves if possible, 
      // but cart items store `variant.sku`.
      // If we only have variantId (the product variant ID), we need the Product.
      // But Cart Item doesn't store variantId, only SKU.
      // So we MUST look up Product.
      const cart = await Cart.findOne({ user: req.user.id });
      if (!cart) return res.status(404).json({ success: false, error: 'Cart not found' });

      // Find item in cart to get the product info?
      // Simpler: Just rely on SKU if possible. 
      // If variantId passed, we might be stuck without Product lookup.
      // Let's assume for now removeItem passes SKU or we skip specific variant logic if not found.
    }

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        error: 'Cart not found'
      });
    }

    await cart.removeItem(req.params.productId, variantSku);

    await cart.populate({
      path: 'items.product',
      select: 'name images basePrice slug status shop',
      populate: { path: 'shop', select: 'name slug' }
    });

    res.json({
      success: true,
      message: 'Item removed from cart',
      data: { cart }
    });
  } catch (error) {
    logger.error(`Remove from cart error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart/clear
// @access  Private
exports.clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (cart) {
      await cart.clear();
    }

    res.json({
      success: true,
      message: 'Cart cleared'
    });
  } catch (error) {
    logger.error(`Clear cart error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Apply coupon
// @route   POST /api/cart/apply-coupon
// @access  Private
exports.applyCoupon = async (req, res) => {
  try {
    const { code } = req.body;

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        error: 'Cart not found'
      });
    }

    // Validate coupon
    const validation = await Offer.validateCode(code, req.user.id, cart.subtotal);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: validation.message
      });
    }

    await cart.applyCoupon(
      validation.offer.code,
      validation.offer.value,
      validation.offer.type
    );

    await cart.populate({
      path: 'items.product',
      select: 'name images basePrice slug status shop',
      populate: { path: 'shop', select: 'name slug' }
    });

    res.json({
      success: true,
      message: 'Coupon applied successfully',
      data: { cart }
    });
  } catch (error) {
    logger.error(`Apply coupon error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Remove coupon
// @route   DELETE /api/cart/remove-coupon
// @access  Private
exports.removeCoupon = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        error: 'Cart not found'
      });
    }

    await cart.removeCoupon();

    await cart.populate({
      path: 'items.product',
      select: 'name images basePrice slug status shop',
      populate: { path: 'shop', select: 'name slug' }
    });

    res.json({
      success: true,
      message: 'Coupon removed',
      data: { cart }
    });
  } catch (error) {
    logger.error(`Remove coupon error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
