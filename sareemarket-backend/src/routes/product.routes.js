const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { protect, authorize } = require('../middleware/auth');
const { 
  idParamValidation, 
  slugParamValidation,
  handleValidationErrors,
  paginationValidation,
  createProductValidation,
  createReviewValidation
} = require('../middleware/validation');

// Public routes
router.get('/', paginationValidation, handleValidationErrors, productController.getProducts);
router.get('/featured/list', productController.getFeaturedProducts);
router.get('/trending/list', productController.getTrendingProducts);
router.get('/new-arrivals/list', productController.getNewArrivals);
router.get('/:slug', slugParamValidation, handleValidationErrors, productController.getProduct);
router.get('/:id/reviews', idParamValidation, handleValidationErrors, productController.getProductReviews);
router.get('/:id/related', idParamValidation, handleValidationErrors, productController.getRelatedProducts);

// Protected routes
router.post('/', protect, createProductValidation, handleValidationErrors, productController.createProduct);
router.put('/:id', protect, idParamValidation, handleValidationErrors, productController.updateProduct);
router.delete('/:id', protect, idParamValidation, handleValidationErrors, productController.deleteProduct);
router.post('/:id/reviews', protect, idParamValidation, createReviewValidation, handleValidationErrors, productController.addReview);
router.put('/:id/images', protect, idParamValidation, handleValidationErrors, productController.updateImages);
router.put('/:id/variants', protect, idParamValidation, handleValidationErrors, productController.updateVariants);

module.exports = router;
