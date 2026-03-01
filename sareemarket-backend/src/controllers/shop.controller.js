const mongoose = require('mongoose');
const Shop = mongoose.model('Shop');
const Product = mongoose.model('Product');
const Order = mongoose.model('Order');
const User = mongoose.model('User');
const Category = mongoose.model('Category');
const logger = require('../utils/logger');

// @desc    Get all shops
// @route   GET /api/shops
// @access  Public
exports.getShops = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      category,
      sort = 'rating',
      status = 'active',
      verified
    } = req.query;

    const query = { status };

    if (verified === 'true') {
      query.verificationStatus = 'verified';
    }

    if (category) {
      query.categories = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    let sortOption = {};
    switch (sort) {
      case 'rating':
        sortOption = { 'rating.average': -1, 'rating.count': -1 };
        break;
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'popular':
        sortOption = { followerCount: -1 };
        break;
      case 'sales':
        sortOption = { totalSales: -1 };
        break;
      default:
        sortOption = { 'rating.average': -1 };
    }

    const shops = await Shop.find(query)
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('owner', 'name avatar')
      .populate('categories', 'name slug');

    const total = await Shop.countDocuments(query);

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
    logger.error(`Get shops error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get current user's shop
// @route   GET /api/shops/my-shop
// @access  Private
exports.getMyShop = async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user.id })
      .populate('categories', 'name slug');

    if (!shop) {
      return res.status(404).json({
        success: true,
        data: { shop: null }
      });
    }

    res.json({
      success: true,
      data: { shop }
    });
  } catch (error) {
    logger.error(`Get my shop error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single shop
// @route   GET /api/shops/:slug
// @access  Public
exports.getShop = async (req, res) => {
  try {
    const shop = await Shop.findOne({ slug: req.params.slug })
      .populate('owner', 'name avatar createdAt')
      .populate('categories', 'name slug')
      .populate('followers', 'name avatar');

    if (!shop) {
      return res.status(404).json({
        success: false,
        error: 'Shop not found'
      });
    }

    // Increment view count
    shop.analytics.views += 1;
    await shop.save();

    res.json({
      success: true,
      data: { shop }
    });
  } catch (error) {
    logger.error(`Get shop error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create shop
// @route   POST /api/shops
// @access  Private
exports.createShop = async (req, res) => {
  try {
    const shopData = {
      ...req.body,
      owner: req.user.id
    };

    const shop = await Shop.create(shopData);

    // Update user role to seller if not already
    const user = await User.findById(req.user.id);
    if (user.role === 'customer') {
      user.role = 'seller';
      await user.save();
    }

    res.status(201).json({
      success: true,
      message: 'Shop created successfully',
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

// @desc    Update shop
// @route   PUT /api/shops/:id
// @access  Private
exports.updateShop = async (req, res) => {
  try {
    let shop = await Shop.findById(req.params.id);

    if (!shop) {
      return res.status(404).json({
        success: false,
        error: 'Shop not found'
      });
    }

    // Check ownership
    if (shop.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this shop'
      });
    }

    shop = await Shop.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Shop updated successfully',
      data: { shop }
    });
  } catch (error) {
    logger.error(`Update shop error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Delete shop
// @route   DELETE /api/shops/:id
// @access  Private
exports.deleteShop = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);

    if (!shop) {
      return res.status(404).json({
        success: false,
        error: 'Shop not found'
      });
    }

    // Check ownership
    if (shop.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this shop'
      });
    }

    await shop.deleteOne();

    res.json({
      success: true,
      message: 'Shop deleted successfully'
    });
  } catch (error) {
    logger.error(`Delete shop error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get shop products
// @route   GET /api/shops/:slug/products
// @access  Public
exports.getShopProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20, sort = 'newest', category } = req.query;

    const shop = await Shop.findOne({ slug: req.params.slug });
    if (!shop) {
      return res.status(404).json({
        success: false,
        error: 'Shop not found'
      });
    }

    const query = { shop: shop._id, status: 'active' };
    if (category) query.category = category;

    let sortOption = {};
    switch (sort) {
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'price_low':
        sortOption = { basePrice: 1 };
        break;
      case 'price_high':
        sortOption = { basePrice: -1 };
        break;
      case 'popular':
        sortOption = { salesCount: -1 };
        break;
      case 'rating':
        sortOption = { 'rating.average': -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const products = await Product.find(query)
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('category', 'name slug');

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
    logger.error(`Get shop products error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get shop orders
// @route   GET /api/shops/:id/orders
// @access  Private
exports.getShopOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;

    const shop = await Shop.findById(req.params.id);
    if (!shop) {
      return res.status(404).json({
        success: false,
        error: 'Shop not found'
      });
    }

    // Check ownership
    if (shop.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view these orders'
      });
    }

    const orders = await Order.getShopOrders(shop._id, { page, limit, status });
    const total = await Order.countDocuments({ 'items.shop': shop._id });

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
    logger.error(`Get shop orders error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get shop dashboard stats
// @route   GET /api/shops/:id/dashboard
// @access  Private
exports.getDashboard = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) {
      return res.status(404).json({
        success: false,
        error: 'Shop not found'
      });
    }

    // Check ownership
    if (shop.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this dashboard'
      });
    }

    // Get order stats
    const orderStats = await Order.aggregate([
      { $match: { 'items.shop': shop._id } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          pendingOrders: {
            $sum: { $cond: [{ $in: ['$status', ['pending', 'confirmed', 'processing']] }, 1, 0] }
          },
          completedOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
          }
        }
      }
    ]);

    // Get daily sales for last 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const dailySales = await Order.aggregate([
      {
        $match: {
          'items.shop': shop._id,
          status: 'delivered',
          createdAt: { $gte: thirtyDaysAgo }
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

    // Map dailySales to salesChart for frontend
    const salesChart = dailySales.map(item => ({
      label: item._id,
      sales: item.revenue,
      orders: item.orders
    }));

    // Get top products
    const topProducts = await Product.find({ shop: shop._id })
      .sort({ salesCount: -1 })
      .limit(5)
      .select('name images salesCount rating basePrice'); // Added basePrice for revenue calculation

    // Get top products with formatted fields
    const formattedTopProducts = topProducts.map(p => ({
      name: p.name,
      sales: p.salesCount || 0,
      revenue: (p.salesCount || 0) * (p.basePrice || 0) // Approximation if not tracked separately
    }));

    // Get recent orders
    const recentOrders = await Order.find({ 'items.shop': shop._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate({ path: 'user', select: 'name' })
      .populate({ path: 'items.product', select: 'name images' });

    res.json({
      success: true,
      data: {
        stats: {
          totalOrders: orderStats[0]?.totalOrders || 0,
          totalRevenue: orderStats[0]?.totalRevenue || 0,
          pendingOrders: orderStats[0]?.pendingOrders || 0,
          completedOrders: orderStats[0]?.completedOrders || 0,
          totalProducts: shop.totalProducts,
          followerCount: shop.followerCount,
          rating: shop.rating
        },
        salesChart,
        topProducts: formattedTopProducts,
        recentOrders
      }
    });
  } catch (error) {
    logger.error(`Get shop dashboard error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Verify shop (admin only)
// @route   PUT /api/shops/:id/verify
// @access  Private/Admin
exports.verifyShop = async (req, res) => {
  try {
    const { status, notes } = req.body;

    const shop = await Shop.findByIdAndUpdate(
      req.params.id,
      {
        verificationStatus: status,
        notes,
        status: status === 'verified' ? 'active' : 'pending'
      },
      { new: true }
    );

    if (!shop) {
      return res.status(404).json({
        success: false,
        error: 'Shop not found'
      });
    }

    // TODO: Send notification to shop owner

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

// @desc    Get featured shops
// @route   GET /api/shops/featured/list
// @access  Public
exports.getFeaturedShops = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const shops = await Shop.getFeatured(parseInt(limit));

    res.json({
      success: true,
      data: { shops }
    });
  } catch (error) {
    logger.error(`Get featured shops error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get top rated shops
// @route   GET /api/shops/top-rated/list
// @access  Public
exports.getTopRatedShops = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const shops = await Shop.getTopRated(parseInt(limit));

    res.json({
      success: true,
      data: { shops }
    });
  } catch (error) {
    logger.error(`Get top rated shops error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
