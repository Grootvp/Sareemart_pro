const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const { protect, authorize } = require('../middleware/auth');
const { 
  idParamValidation, 
  handleValidationErrors 
} = require('../middleware/validation');

// Public routes
router.get('/product/:productId', reviewController.getProductReviews);

// Protected routes
router.get('/my-reviews', protect, reviewController.getMyReviews);
router.put('/:id/helpful', protect, idParamValidation, handleValidationErrors, reviewController.markHelpful);
router.post('/:id/reply', protect, authorize('seller', 'admin'), idParamValidation, handleValidationErrors, reviewController.addReply);

// Admin routes
router.get('/', protect, authorize('admin'), reviewController.getAllReviews);
router.put('/:id/status', protect, authorize('admin'), idParamValidation, handleValidationErrors, reviewController.updateStatus);
router.delete('/:id', protect, authorize('admin'), idParamValidation, handleValidationErrors, reviewController.deleteReview);

module.exports = router;
