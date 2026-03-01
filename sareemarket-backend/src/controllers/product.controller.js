const mongoose = require('mongoose');
const Product = mongoose.model('Product');
const Shop = mongoose.model('Shop');
const Category = mongoose.model('Category');
const Review = mongoose.model('Review');
const Order = mongoose.model('Order');
const logger = require('../utils/logger');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      category,
      shop,
      minPrice,
      maxPrice,
      sort = 'newest',
      status = 'active',
      featured,
      trending
    } = req.query;

    const query = { status };

    if (category) query.category = category;
    if (shop) query.shop = shop;
    if (featured === 'true') query.isFeatured = true;
    if (trending === 'true') query.isTrending = true;

    if (minPrice || maxPrice) {
      query.basePrice = {};
      if (minPrice) query.basePrice.$gte = parseFloat(minPrice);
      if (maxPrice) query.basePrice.$lte = parseFloat(maxPrice);
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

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
      case 'views':
        sortOption = { viewCount: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const products = await Product.find(query)
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('shop', 'name slug logo')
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
    logger.error(`Get products error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single product
// @route   GET /api/products/:slug
// @access  Public
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug })
      .populate('shop', 'name slug logo rating contactInfo policies')
      .populate('category', 'name slug attributes')
      .populate('relatedProducts', 'name images basePrice slug rating');

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Increment view count
    await product.incrementViews();

    res.json({
      success: true,
      data: { product }
    });
  } catch (error) {
    logger.error(`Get product error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private
exports.createProduct = async (req, res) => {
  try {
    // Check if user has a shop
    const shop = await Shop.findOne({ owner: req.user.id });
    if (!shop) {
      return res.status(400).json({
        success: false,
        error: 'You need to create a shop first'
      });
    }

    const productData = {
      ...req.body,
      shop: shop._id
    };

    const product = await Product.create(productData);

    // Update shop product count
    shop.totalProducts += 1;
    await shop.save();

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: { product }
    });
  } catch (error) {
    logger.error(`Create product error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private
exports.updateProduct = async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Check ownership
    const shop = await Shop.findById(product.shop);
    if (shop.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this product'
      });
    }

    product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Product updated successfully',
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

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Check ownership
    const shop = await Shop.findById(product.shop);
    if (shop.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this product'
      });
    }

    await product.deleteOne();

    // Update shop product count
    shop.totalProducts -= 1;
    await shop.save();

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    logger.error(`Delete product error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get product reviews
// @route   GET /api/products/:id/reviews
// @access  Public
exports.getProductReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = 'newest' } = req.query;

    const reviews = await Review.getProductReviews(req.params.id, {
      page,
      limit,
      sort
    });

    const total = await Review.countDocuments({
      product: req.params.id,
      status: 'approved'
    });

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get product reviews error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Add product review
// @route   POST /api/products/:id/reviews
// @access  Private
exports.addReview = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Check if user already reviewed
    const existingReview = await Review.findOne({
      product: req.params.id,
      user: req.user.id
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        error: 'You have already reviewed this product'
      });
    }

    const review = await Review.create({
      ...req.body,
      product: req.params.id,
      user: req.user.id,
      shop: product.shop
    });

    // Update product rating
    await product.updateRating(req.body.rating);

    // Update shop rating
    const shop = await Shop.findById(product.shop);
    await shop.updateRating(req.body.rating);

    res.status(201).json({
      success: true,
      message: 'Review added successfully',
      data: { review }
    });
  } catch (error) {
    logger.error(`Add review error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get featured products
// @route   GET /api/products/featured/list
// @access  Public
exports.getFeaturedProducts = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const products = await Product.getFeatured(parseInt(limit));

    res.json({
      success: true,
      data: { products }
    });
  } catch (error) {
    logger.error(`Get featured products error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get trending products
// @route   GET /api/products/trending/list
// @access  Public
exports.getTrendingProducts = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const products = await Product.getTrending(parseInt(limit));

    res.json({
      success: true,
      data: { products }
    });
  } catch (error) {
    logger.error(`Get trending products error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get new arrivals
// @route   GET /api/products/new-arrivals/list
// @access  Public
exports.getNewArrivals = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const products = await Product.getNewArrivals(parseInt(limit));

    res.json({
      success: true,
      data: { products }
    });
  } catch (error) {
    logger.error(`Get new arrivals error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get related products
// @route   GET /api/products/:id/related
// @access  Public
exports.getRelatedProducts = async (req, res) => {
  try {
    const { limit = 8 } = req.query;

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    const relatedProducts = await Product.find({
      _id: { $ne: product._id },
      category: product.category,
      status: 'active'
    })
      .limit(parseInt(limit))
      .populate('shop', 'name slug');

    res.json({
      success: true,
      data: { products: relatedProducts }
    });
  } catch (error) {
    logger.error(`Get related products error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update product images
// @route   PUT /api/products/:id/images
// @access  Private
exports.updateImages = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Check ownership
    const shop = await Shop.findById(product.shop);
    if (shop.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this product'
      });
    }

    product.images = req.body.images;
    await product.save();

    res.json({
      success: true,
      message: 'Images updated successfully',
      data: { images: product.images }
    });
  } catch (error) {
    logger.error(`Update images error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update product variants
// @route   PUT /api/products/:id/variants
// @access  Private
exports.updateVariants = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Check ownership
    const shop = await Shop.findById(product.shop);
    if (shop.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this product'
      });
    }

    product.variants = req.body.variants;
    await product.save();

    res.json({
      success: true,
      message: 'Variants updated successfully',
      data: { variants: product.variants }
    });
  } catch (error) {
    logger.error(`Update variants error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get product details for seller with analytics
// @route   GET /api/seller/products/:id
// @access  Private (Seller/Admin)
exports.getSellerProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug');

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    // Check ownership (sellers can only see their own products)
    const shop = await Shop.findById(product.shop);
    if (!shop || (shop.owner.toString() !== req.user.id && req.user.role !== 'admin')) {
      return res.status(403).json({ success: false, error: 'Not authorized to view this product' });
    }

    // Calculate real-time sales analytics from orders
    const orders = await Order.find({
      'items.product': product._id,
      status: { $in: ['confirmed', 'processing', 'shipped', 'delivered'] }
    });

    let totalRevenue = 0;
    let unitsSold = 0;
    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.product.toString() === product._id.toString()) {
          totalRevenue += item.total || 0;
          unitsSold += item.quantity || 0;
        }
      });
    });

    const analytics = {
      totalRevenue,
      totalSales: unitsSold || product.salesCount || 0,
      totalViews: product.viewCount || 0,
      currentStock: product.inventory?.available || 0,
      wishlistCount: product.wishlistCount || 0,
      conversionRate: product.viewCount > 0
        ? ((unitsSold / product.viewCount) * 100).toFixed(1)
        : '0.0'
    };

    res.json({
      success: true,
      data: { product, analytics }
    });
  } catch (error) {
    logger.error(`Get seller product error: ${error.message}`);
    res.status(500).json({ success: false, error: error.message });
  }
};
