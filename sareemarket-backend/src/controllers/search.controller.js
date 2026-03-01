const { Product, Shop, Category } = require('../models');
const logger = require('../utils/logger');

// @desc    Search products, shops, and categories
// @route   GET /api/search
// @access  Public
exports.search = async (req, res) => {
  try {
    const { q, type = 'all', page = 1, limit = 20 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Search query must be at least 2 characters'
      });
    }

    const searchRegex = new RegExp(q, 'i');
    const results = {};

    // Search products
    if (type === 'all' || type === 'products') {
      const products = await Product.find({
        $or: [
          { name: searchRegex },
          { description: searchRegex },
          { tags: { $in: [searchRegex] } }
        ],
        status: 'active'
      })
        .sort({ salesCount: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .populate('shop', 'name slug logo');

      const productTotal = await Product.countDocuments({
        $or: [
          { name: searchRegex },
          { description: searchRegex },
          { tags: { $in: [searchRegex] } }
        ],
        status: 'active'
      });

      results.products = {
        items: products,
        total: productTotal
      };
    }

    // Search shops
    if (type === 'all' || type === 'shops') {
      const shops = await Shop.find({
        $or: [
          { name: searchRegex },
          { description: searchRegex }
        ],
        status: 'active'
      })
        .sort({ 'rating.average': -1 })
        .limit(10);

      results.shops = {
        items: shops,
        total: await Shop.countDocuments({
          $or: [
            { name: searchRegex },
            { description: searchRegex }
          ],
          status: 'active'
        })
      };
    }

    // Search categories
    if (type === 'all' || type === 'categories') {
      const categories = await Category.find({
        $or: [
          { name: searchRegex },
          { description: searchRegex }
        ],
        isActive: true
      }).limit(10);

      results.categories = {
        items: categories,
        total: await Category.countDocuments({
          $or: [
            { name: searchRegex },
            { description: searchRegex }
          ],
          isActive: true
        })
      };
    }

    // Save search history for logged in users
    if (req.user) {
      const { User } = require('../models');
      await User.findByIdAndUpdate(req.user.id, {
        $push: {
          searchHistory: {
            query: q,
            filters: { type },
            timestamp: new Date()
          }
        }
      });
    }

    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    logger.error(`Search error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get search suggestions
// @route   GET /api/search/suggestions
// @access  Public
exports.getSuggestions = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length < 2) {
      return res.json({
        success: true,
        data: { suggestions: [] }
      });
    }

    const searchRegex = new RegExp(q, 'i');

    // Get product suggestions
    const products = await Product.find({
      name: searchRegex,
      status: 'active'
    })
      .select('name')
      .limit(5);

    // Get category suggestions
    const categories = await Category.find({
      name: searchRegex,
      isActive: true
    })
      .select('name')
      .limit(3);

    // Get shop suggestions
    const shops = await Shop.find({
      name: searchRegex,
      status: 'active'
    })
      .select('name')
      .limit(3);

    const suggestions = [
      ...products.map(p => ({ type: 'product', name: p.name })),
      ...categories.map(c => ({ type: 'category', name: c.name })),
      ...shops.map(s => ({ type: 'shop', name: s.name }))
    ];

    res.json({
      success: true,
      data: { suggestions }
    });
  } catch (error) {
    logger.error(`Get suggestions error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get trending searches
// @route   GET /api/search/trending
// @access  Public
exports.getTrendingSearches = async (req, res) => {
  try {
    const { User } = require('../models');

    // Aggregate search history
    const trending = await User.aggregate([
      { $unwind: '$searchHistory' },
      {
        $group: {
          _id: '$searchHistory.query',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: {
        trending: trending.map(t => ({
          query: t._id,
          count: t.count
        }))
      }
    });
  } catch (error) {
    logger.error(`Get trending searches error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get filter options
// @route   GET /api/search/filters
// @access  Public
exports.getFilterOptions = async (req, res) => {
  try {
    // Get price ranges
    const priceStats = await Product.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: null,
          minPrice: { $min: '$basePrice' },
          maxPrice: { $max: '$basePrice' }
        }
      }
    ]);

    // Get categories
    const categories = await Category.find({ isActive: true })
      .select('name slug')
      .sort({ name: 1 });

    // Get rating options
    const ratings = [5, 4, 3, 2, 1];

    res.json({
      success: true,
      data: {
        priceRange: priceStats[0] || { minPrice: 0, maxPrice: 100000 },
        categories,
        ratings
      }
    });
  } catch (error) {
    logger.error(`Get filter options error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
