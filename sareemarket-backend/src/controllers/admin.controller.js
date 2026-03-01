const mongoose = require('mongoose');
const User = mongoose.model('User');
const Shop = mongoose.model('Shop');
const Product = mongoose.model('Product');
const Order = mongoose.model('Order');
const Wallet = mongoose.model('Wallet');
const Report = require('../models/Report');
const logger = require('../utils/logger');

// Helper: parse sort param like 'name:asc' or 'createdAt:desc' into a Mongoose sort object
function parseSortParam(sortStr, defaultSort = { createdAt: -1 }) {
  if (!sortStr) return defaultSort;
  const [field, order] = sortStr.split(':');
  if (!field) return defaultSort;
  return { [field]: order === 'asc' ? 1 : -1 };
}

// @desc    Get dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
  try {
    console.log('--- DEBUG START ---');
    console.log('User:', typeof User, !!User);
    console.log('Shop:', typeof Shop, !!Shop);
    console.log('Product:', typeof Product, !!Product);
    console.log('Order:', typeof Order, !!Order);
    console.log('Wallet:', typeof Wallet, !!Wallet);
    console.log('--- DEBUG END ---');

    // Get counts
    const totalUsers = await User.countDocuments();
    const totalShops = await Shop.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();

    // Get revenue
    const revenueStats = await Order.aggregate([
      { $match: { status: 'delivered' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
          avgOrderValue: { $avg: '$total' }
        }
      }
    ]);

    // Get recent orders
    // Get recent orders
    const recentOrders = await Order.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .populate({ path: 'user', select: 'name' })
      .populate({ path: 'items.product', select: 'name images' });

    // Get pending verifications
    const pendingShops = await Shop.countDocuments({ verificationStatus: 'pending' });
    const pendingProducts = await Product.countDocuments({ status: 'draft' });

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalShops,
          totalProducts,
          totalOrders,
          totalRevenue: revenueStats[0]?.totalRevenue || 0,
          avgOrderValue: revenueStats[0]?.avgOrderValue || 0,
          pendingShops,
          pendingProducts
        },
        recentOrders
      }
    });
  } catch (error) {
    logger.error(`Get dashboard stats error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get sales chart data
// @route   GET /api/admin/sales-chart
// @access  Private/Admin
exports.getSalesChart = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const salesData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: { $in: ['delivered', 'shipped', 'processing'] }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: { salesData }
    });
  } catch (error) {
    logger.error(`Get sales chart error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get orders chart data
// @route   GET /api/admin/orders-chart
// @access  Private/Admin
exports.getOrdersChart = async (req, res) => {
  try {
    const orderStats = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: { orderStats }
    });
  } catch (error) {
    logger.error(`Get orders chart error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role, status, sort } = req.query;

    const query = {};
    if (role) query.role = role;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const sortObj = parseSortParam(sort);
    const users = await User.find(query)
      .select('-password -refreshTokens')
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get all users error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create new user
// @route   POST /api/admin/users
// @access  Private/Admin
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, phone, role, status } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        error: 'User already exists'
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: role || 'customer',
      status: status || 'active',
      isEmailVerified: true // Admin created users are auto-verified
    });

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status
        }
      }
    });

  } catch (error) {
    logger.error(`Create user error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create new shop
// @route   POST /api/admin/shops
// @access  Private/Admin
exports.createShop = async (req, res) => {
  try {
    const {
      name,
      ownerName,
      email,
      phone,
      description,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      country,
      gstNumber,
      registrationNumber,
      commissionPercentage,
      category,
      status,
      isFeatured,
      isVerified,
      image, // Logo
      banner
    } = req.body;

    // Check if user exists for owner, if not create one
    let owner = await User.findOne({ email });

    // If owner doesn't exist, we need to create one as a seller
    // For simplicity in this admin flow, we'll assume the email must already exist or we auto-create a temp user
    // But the requirement says "Owner Name", "Owner Email". 
    // Let's first check if shop name exists
    const shopExists = await Shop.findOne({ name });
    if (shopExists) {
      return res.status(400).json({ success: false, error: 'Shop name already exists' });
    }

    if (!owner) {
      // Optional: Create a user for the shop owner if they don't exist
      // For now, let's require the user to be created first or just fail
      // Per requirements: "Owner Name", "Owner Email" -> imply we might need to create user?
      // Let's create a user with default password if not exists
      const tempPassword = 'password123'; // In real app, send email invite
      owner = await User.create({
        name: ownerName,
        email,
        password: tempPassword,
        phone,
        role: 'seller',
        status: 'active',
        isEmailVerified: true
      });
    } else {
      // Ensure user is seller
      if (owner.role !== 'seller' && owner.role !== 'admin') {
        owner.role = 'seller';
        await owner.save();
      }
    }

    const shop = await Shop.create({
      name,
      slug: name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''),
      owner: owner._id,
      description,
      logo: image || 'https://via.placeholder.com/150',
      banner: banner || 'https://via.placeholder.com/800x200',
      address: {
        street: addressLine1 + (addressLine2 ? ', ' + addressLine2 : ''),
        city,
        state,
        zipCode: pincode, // Mapping pincode to zipCode
        country
      },
      gstNumber,
      registrationNumber,
      commissionRate: commissionPercentage,
      status: status === 'active' ? 'active' : 'inactive', // Map boolean/string to enum
      verificationStatus: isVerified ? 'verified' : 'pending',
      isFeatured: isFeatured || false,
      rating: 0,
      followers: 0,
      totalSales: 0,
      totalProducts: 0
    });

    res.status(201).json({
      success: true,
      data: { shop }
    });

  } catch (error) {
    logger.error(`Create shop error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update user status
// @route   PUT /api/admin/users/:id/status
// @access  Private/Admin
exports.updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).select('-password -refreshTokens');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User status updated',
      data: { user }
    });
  } catch (error) {
    logger.error(`Update user status error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    if (user.role === 'admin') {
      return res.status(403).json({ success: false, error: 'Cannot delete admin users' });
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    logger.error(`Delete user error: ${error.message}`);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get pending shops
// @route   GET /api/admin/shops/pending
// @access  Private/Admin
exports.getPendingShops = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const shops = await Shop.find({ verificationStatus: 'pending' })
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Shop.countDocuments({ verificationStatus: 'pending' });

    res.json({
      success: true,
      data: {
        shops,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get pending shops error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Verify shop
// @route   PUT /api/admin/shops/:id/verify
// @access  Private/Admin
exports.verifyShop = async (req, res) => {
  try {
    const { status, notes } = req.body;

    const shop = await Shop.findByIdAndUpdate(
      req.params.id,
      {
        verificationStatus: status,
        status: status === 'verified' ? 'active' : 'pending',
        notes
      },
      { new: true }
    );

    if (!shop) {
      return res.status(404).json({
        success: false,
        error: 'Shop not found'
      });
    }

    res.json({
      success: true,
      message: `Shop ${status} successfully`,
      data: { shop }
    });
  } catch (error) {
    logger.error(`Verify shop error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get pending products
// @route   GET /api/admin/products/pending
// @access  Private/Admin
exports.getPendingProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const products = await Product.find({ status: 'draft' })
      .populate('shop', 'name slug')
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Product.countDocuments({ status: 'draft' });

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get pending products error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Approve product
// @route   PUT /api/admin/products/:id/approve
// @access  Private/Admin
exports.approveProduct = async (req, res) => {
  try {
    const { status } = req.body;

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    res.json({
      success: true,
      message: 'Product approved',
      data: { product }
    });
  } catch (error) {
    logger.error(`Approve product error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get recent orders
// @route   GET /api/admin/orders/recent
// @access  Private/Admin

exports.getRecentOrders = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate('user', 'name')
      .populate({ path: 'items.product', select: 'name images' });

    res.json({
      success: true,
      data: { orders }
    });
  } catch (error) {
    logger.error(`Get recent orders error: ${error.message}`);
    console.error('Get recent orders unexpected error:', error); // Log to terminal
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};


// @desc    Process refund
// @route   PUT /api/admin/orders/:id/refund
// @access  Private/Admin
exports.processRefund = async (req, res) => {
  try {
    const { amount, reason } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    order.refunds.push({
      amount,
      reason,
      status: 'processed',
      processedAt: new Date(),
      processedBy: req.user.id
    });

    order.paymentStatus = amount >= order.total ? 'refunded' : 'partially_refunded';
    await order.save();

    // Credit customer wallet
    const wallet = await Wallet.getOrCreate(order.user, 'customer');
    await wallet.credit(amount, 'Order refund', 'refund', order);

    res.json({
      success: true,
      message: 'Refund processed',
      data: { order }
    });
  } catch (error) {
    logger.error(`Process refund error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get sales report
// @route   GET /api/admin/reports/sales
// @access  Private/Admin
exports.getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const matchStage = {};
    if (startDate && endDate) {
      matchStage.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const report = await Order.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          avgOrderValue: { $avg: '$total' },
          totalDiscount: { $sum: '$discount' },
          totalTax: { $sum: '$tax' },
          totalShipping: { $sum: '$shipping' }
        }
      }
    ]);

    res.json({
      success: true,
      data: { report: report[0] || {} }
    });
  } catch (error) {
    logger.error(`Get sales report error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get products report
// @route   GET /api/admin/reports/products
// @access  Private/Admin
exports.getProductsReport = async (req, res) => {
  try {
    const topProducts = await Product.find()
      .sort({ salesCount: -1 })
      .limit(10)
      .select('name salesCount viewCount rating')
      .populate('shop', 'name');

    const lowStockProducts = await Product.find({
      'inventory.available': { $lt: 5 },
      status: 'active'
    })
      .select('name inventory')
      .populate('shop', 'name');

    res.json({
      success: true,
      data: {
        topProducts,
        lowStockProducts
      }
    });
  } catch (error) {
    logger.error(`Get products report error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get shops report
// @route   GET /api/admin/reports/shops
// @access  Private/Admin
exports.getShopsReport = async (req, res) => {
  try {
    const topShops = await Shop.find()
      .sort({ totalSales: -1 })
      .limit(10)
      .select('name totalSales totalRevenue rating followerCount');

    const pendingShops = await Shop.countDocuments({ verificationStatus: 'pending' });
    const activeShops = await Shop.countDocuments({ status: 'active' });
    const suspendedShops = await Shop.countDocuments({ status: 'suspended' });

    res.json({
      success: true,
      data: {
        topShops,
        stats: {
          pending: pendingShops,
          active: activeShops,
          suspended: suspendedShops
        }
      }
    });
  } catch (error) {
    logger.error(`Get shops report error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get settings
// @route   GET /api/admin/settings
// @access  Private/Admin
exports.getSettings = async (req, res) => {
  try {
    // Return app settings
    const settings = {
      commissionRate: 10,
      freeShippingThreshold: 999,
      defaultShippingCost: 99,
      maxProductImages: 10,
      maxVariants: 20,
      payoutSchedule: 'weekly'
    };

    res.json({
      success: true,
      data: { settings }
    });
  } catch (error) {
    logger.error(`Get settings error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update settings
// @route   PUT /api/admin/settings
// @access  Private/Admin
exports.updateSettings = async (req, res) => {
  try {
    // Update settings logic here
    // For now, just return the updated settings

    res.json({
      success: true,
      message: 'Settings updated',
      data: { settings: req.body }
    });
  } catch (error) {
    logger.error(`Update settings error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
// @desc    Get category stats
// @route   GET /api/admin/analytics/categories
// @access  Private/Admin
exports.getCategoryStats = async (req, res) => {
  try {
    const categoryStats = await Order.aggregate([
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $lookup: {
          from: 'categories',
          localField: 'product.category',
          foreignField: '_id',
          as: 'category'
        }
      },
      { $unwind: '$category' },
      {
        $group: {
          _id: '$category.name',
          value: { $sum: '$items.total' }, // Revenue
          count: { $sum: '$items.quantity' } // Units sold
        }
      },
      { $sort: { value: -1 } }
    ]);

    res.json({
      success: true,
      data: { categoryStats }
    });
  } catch (error) {
    logger.error(`Get category stats error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get vendor performance
// @route   GET /api/admin/analytics/vendors
// @access  Private/Admin
exports.getVendorPerformance = async (req, res) => {
  try {
    const vendorStats = await Order.aggregate([
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'shops',
          localField: 'items.shop',
          foreignField: '_id',
          as: 'shop'
        }
      },
      { $unwind: '$shop' },
      {
        $group: {
          _id: '$shop.name',
          revenue: { $sum: '$items.total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { revenue: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: { vendorStats }
    });
  } catch (error) {
    logger.error(`Get vendor performance error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get payment method stats
// @route   GET /api/admin/analytics/payment-methods
// @access  Private/Admin
exports.getPaymentMethodStats = async (req, res) => {
  try {
    const paymentStats = await Order.aggregate([
      { $unwind: '$payments' },
      {
        $group: {
          _id: '$payments.method',
          count: { $sum: 1 },
          amount: { $sum: '$payments.amount' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: { paymentStats }
    });
  } catch (error) {
    logger.error(`Get payment method stats error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get all products (Admin)
// @route   GET /api/admin/products
// @access  Private/Admin
exports.getAllProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, status, category, shop, sort } = req.query;

    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (shop) query.shop = shop;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } }
      ];
    }

    const sortObj = parseSortParam(sort);
    const products = await Product.find(query)
      .populate('shop', 'name slug')
      .populate('category', 'name')
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Product.countDocuments(query);

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get all products error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single product (Admin)
// @route   GET /api/admin/products/:id
// @access  Private/Admin
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('shop', 'name slug owner email phone')
      .populate('category', 'name');

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    // Get product stats
    const orderCount = await Order.countDocuments({ 'items.product': product._id });
    const revenue = await Order.aggregate([
      { $unwind: '$items' },
      { $match: { 'items.product': product._id, status: { $in: ['delivered', 'shipped'] } } },
      { $group: { _id: null, total: { $sum: '$items.total' } } }
    ]);

    res.json({
      success: true,
      data: {
        product,
        stats: {
          orders: orderCount,
          revenue: revenue[0]?.total || 0
        }
      }
    });
  } catch (error) {
    logger.error(`Get product error: ${error.message}`);
    console.error('Get product details error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update product (Admin)
// @route   PUT /api/admin/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    res.json({
      success: true,
      data: { product }
    });
  } catch (error) {
    logger.error(`Update product error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Delete product (Admin)
// @route   DELETE /api/admin/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    await product.deleteOne();

    res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    logger.error(`Delete product error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/admin/orders
// @access  Private/Admin
exports.getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, status, paymentStatus, sort } = req.query;

    const query = {};
    if (status) query.status = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;

    if (search) {
      // Search by Order ID or User Name
      const users = await User.find({ name: { $regex: search, $options: 'i' } }).select('_id');
      const userIds = users.map(u => u._id);

      let orderIdMatch = null;
      try {
        if (search.match(/^[0-9a-fA-F]{24}$/)) {
          orderIdMatch = search;
        }
      } catch (e) { }

      query.$or = [];
      if (orderIdMatch) query.$or.push({ _id: orderIdMatch });
      if (userIds.length > 0) query.$or.push({ user: { $in: userIds } });

      if (query.$or.length === 0) delete query.$or;
    }

    const sortObj = parseSortParam(sort);
    const orders = await Order.find(query)
      .populate('user', 'name email')
      .populate('items.product', 'name images')
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(query);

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
    logger.error(`Get all orders error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single order (Admin)
// @route   GET /api/admin/orders/:id
// @access  Private/Admin
exports.getOrder = async (req, res) => {
  const { id } = req.params;
  try {
    const order = await Order.findById(id)
      .populate('user', 'name email phone')
      .populate('items.product', 'name images price shop')
      .populate({
        path: 'items.product',
        populate: { path: 'shop', select: 'name' }
      });

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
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

// @desc    Update order (Admin)
// @route   PUT /api/admin/orders/:id
// @access  Private/Admin
exports.updateOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    res.json({
      success: true,
      data: { order }
    });
  } catch (error) {
    logger.error(`Update order error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get all flags (reports)
// @route   GET /api/admin/flags
// @access  Private/Admin
exports.getFlags = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, reason, priority, sort } = req.query;
    const query = {};

    if (status) query.status = status;
    if (reason) query.reason = reason;
    if (priority) query.priority = priority;

    const sortObj = parseSortParam(sort);
    const reports = await Report.find(query)
      .populate('reporter', 'name email')
      .populate('assignedTo', 'name')
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Report.countDocuments(query);

    // Get counts for dashboard cards
    const pendingCount = await Report.countDocuments({ status: 'pending' });
    const investigatingCount = await Report.countDocuments({ status: 'investigating' });
    const resolvedCount = await Report.countDocuments({ status: 'resolved' });

    res.json({
      success: true,
      data: {
        reports,
        stats: {
          pending: pendingCount,
          investigating: investigatingCount,
          resolved: resolvedCount
        },
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get flags error: ${error.message}`);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get single flag details
// @route   GET /api/admin/flags/:id
// @access  Private/Admin
exports.getFlag = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('reporter', 'name email')
      .populate('assignedTo', 'name')
      .populate('resolution.resolvedBy', 'name');

    if (!report) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }

    // Dynamically populate reported item based on itemType
    let itemDetails = null;
    if (report.itemType === 'Product') {
      itemDetails = await Product.findById(report.reportedItem).select('name images shop');
    } else if (report.itemType === 'Shop') {
      itemDetails = await Shop.findById(report.reportedItem).select('name logo owner');
    } else if (report.itemType === 'User') {
      itemDetails = await User.findById(report.reportedItem).select('name email');
    }

    res.json({
      success: true,
      data: {
        report,
        itemDetails
      }
    });
  } catch (error) {
    logger.error(`Get flag error: ${error.message}`);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update flag status
// @route   PUT /api/admin/flags/:id
// @access  Private/Admin
exports.updateFlagStatus = async (req, res) => {
  try {
    const { status, priority, resolution } = req.body;
    const updateData = {};

    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;
    if (resolution) {
      updateData.resolution = {
        ...resolution,
        resolvedAt: new Date(),
        resolvedBy: req.user._id
      };
      // If resolution action involves user/product suspension, handle it here?
      // For now, assume that's a separate action, or we can automate it.
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!report) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }

    res.json({
      success: true,
      data: { report }
    });
  } catch (error) {
    logger.error(`Update flag status error: ${error.message}`);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete flag (report)
// @route   DELETE /api/admin/flags/:id
// @access  Private/Admin
exports.deleteFlag = async (req, res) => {
  try {
    const report = await Report.findByIdAndDelete(req.params.id);

    if (!report) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }

    res.json({ success: true, message: 'Report deleted' });
  } catch (error) {
    logger.error(`Delete flag error: ${error.message}`);
    res.status(500).json({ success: false, error: error.message });
  }
};