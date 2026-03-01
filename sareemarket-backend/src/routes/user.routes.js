const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { protect, authorize } = require('../middleware/auth');
const {
  idParamValidation,
  handleValidationErrors,
  paginationValidation
} = require('../middleware/validation');

// Admin routes
router.get('/', protect, authorize('admin'), paginationValidation, handleValidationErrors, userController.getUsers);
router.get('/:id', protect, authorize('admin'), idParamValidation, handleValidationErrors, userController.getUser);
router.put('/:id', protect, authorize('admin'), idParamValidation, handleValidationErrors, userController.updateUser);
router.delete('/:id', protect, authorize('admin'), idParamValidation, handleValidationErrors, userController.deleteUser);

// User profile routes
router.get('/dashboard', protect, userController.getDashboard);

// Address routes
router.get('/addresses', protect, userController.getAddresses);
router.post('/addresses', protect, userController.addAddress);
router.put('/addresses/:id', protect, userController.updateAddress);
router.delete('/addresses/:id', protect, userController.deleteAddress);

// Wishlist routes
router.get('/wishlist', protect, userController.getWishlist);
router.post('/wishlist/:productId', protect, userController.addToWishlist);
router.delete('/wishlist/:productId', protect, userController.removeFromWishlist);

// Follow shop routes
router.get('/followed-shops', protect, userController.getFollowedShops);
router.post('/follow/:shopId', protect, userController.followShop);
router.delete('/follow/:shopId', protect, userController.unfollowShop);

module.exports = router;
