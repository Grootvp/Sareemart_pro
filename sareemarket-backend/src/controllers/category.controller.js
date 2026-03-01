const mongoose = require('mongoose');
const Category = mongoose.model('Category');
const Product = mongoose.model('Product');
const logger = require('../utils/logger');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
exports.getCategories = async (req, res) => {
  try {
    const { parent, isActive = true } = req.query;

    const query = { isActive };
    if (parent) query.parent = parent;
    else query.parent = null; // Get only top-level categories

    const categories = await Category.find(query)
      .sort({ order: 1, name: 1 })
      .populate('subcategories');

    res.json({
      success: true,
      data: { categories }
    });
  } catch (error) {
    logger.error(`Get categories error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get category tree
// @route   GET /api/categories/tree
// @access  Public
exports.getCategoryTree = async (req, res) => {
  try {
    const tree = await Category.getTree();

    res.json({
      success: true,
      data: { categories: tree }
    });
  } catch (error) {
    logger.error(`Get category tree error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single category
// @route   GET /api/categories/:slug
// @access  Public
exports.getCategory = async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug })
      .populate('subcategories')
      .populate('parent');

    if (!category) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }

    res.json({
      success: true,
      data: { category }
    });
  } catch (error) {
    logger.error(`Get category error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get category products
// @route   GET /api/categories/:slug/products
// @access  Public
exports.getCategoryProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20, sort = 'newest' } = req.query;

    const category = await Category.findOne({ slug: req.params.slug });
    if (!category) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }

    // Get all subcategory IDs
    const subcategories = await Category.find({ ancestors: category._id });
    const categoryIds = [category._id, ...subcategories.map(c => c._id)];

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

    const products = await Product.find({
      category: { $in: categoryIds },
      status: 'active'
    })
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('shop', 'name slug logo');

    const total = await Product.countDocuments({
      category: { $in: categoryIds },
      status: 'active'
    });

    res.json({
      success: true,
      data: {
        products,
        category,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get category products error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create category
// @route   POST /api/categories
// @access  Private/Admin
exports.createCategory = async (req, res) => {
  try {
    const categoryData = { ...req.body };

    // If parent is provided, add to ancestors
    if (req.body.parent) {
      const parentCategory = await Category.findById(req.body.parent);
      if (parentCategory) {
        categoryData.ancestors = [...parentCategory.ancestors, parentCategory._id];
      }
    }

    const category = await Category.create(categoryData);

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: { category }
    });
  } catch (error) {
    logger.error(`Create category error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private/Admin
exports.updateCategory = async (req, res) => {
  try {
    let category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }

    category = await Category.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: { category }
    });
  } catch (error) {
    logger.error(`Update category error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }

    // Check if category has products
    const productCount = await Product.countDocuments({ category: category._id });
    if (productCount > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete category with existing products'
      });
    }

    // Check if category has subcategories
    const subcategoryCount = await Category.countDocuments({ parent: category._id });
    if (subcategoryCount > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete category with existing subcategories'
      });
    }

    await category.deleteOne();

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    logger.error(`Delete category error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get featured categories
// @route   GET /api/categories/featured
// @access  Public
exports.getFeaturedCategories = async (req, res) => {
  try {
    const { limit = 6 } = req.query;

    const categories = await Category.getFeatured(parseInt(limit));

    res.json({
      success: true,
      data: { categories }
    });
  } catch (error) {
    logger.error(`Get featured categories error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
