const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { protect, authorize } = require('../middleware/auth');
const { 
  idParamValidation, 
  handleValidationErrors 
} = require('../middleware/validation');

// Public routes
router.get('/', categoryController.getCategories);
router.get('/tree', categoryController.getCategoryTree);
router.get('/featured', categoryController.getFeaturedCategories);
router.get('/:slug', categoryController.getCategory);
router.get('/:slug/products', categoryController.getCategoryProducts);

// Admin routes
router.post('/', protect, authorize('admin'), categoryController.createCategory);
router.put('/:id', protect, authorize('admin'), idParamValidation, handleValidationErrors, categoryController.updateCategory);
router.delete('/:id', protect, authorize('admin'), idParamValidation, handleValidationErrors, categoryController.deleteCategory);

module.exports = router;
