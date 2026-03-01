const express = require('express');
const router = express.Router();
const shopController = require('../controllers/shop.controller');
const { protect, authorize } = require('../middleware/auth');
const {
  idParamValidation,
  slugParamValidation,
  handleValidationErrors,
  paginationValidation,
  createShopValidation
} = require('../middleware/validation');

// Public routes
router.get('/', paginationValidation, handleValidationErrors, shopController.getShops);
router.get('/featured/list', shopController.getFeaturedShops);
router.get('/top-rated/list', shopController.getTopRatedShops);
router.get('/my-shop', protect, shopController.getMyShop); // Moved here
router.get('/:slug', slugParamValidation, handleValidationErrors, shopController.getShop);
router.get('/:slug/products', slugParamValidation, handleValidationErrors, shopController.getShopProducts);

// Protected routes
router.post('/', protect, createShopValidation, handleValidationErrors, shopController.createShop);
router.put('/:id', protect, idParamValidation, handleValidationErrors, shopController.updateShop);
router.delete('/:id', protect, idParamValidation, handleValidationErrors, shopController.deleteShop);
router.get('/:id/orders', protect, idParamValidation, handleValidationErrors, shopController.getShopOrders);
router.get('/:id/dashboard', protect, idParamValidation, handleValidationErrors, shopController.getDashboard);

// Admin routes
router.put('/:id/verify', protect, authorize('admin'), idParamValidation, handleValidationErrors, shopController.verifyShop);

module.exports = router;
