const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const userController = require('../controllers/user.controller');

// Protected routes
router.get('/', protect, userController.getWishlist);
router.post('/:productId', protect, userController.addToWishlist);
router.delete('/:productId', protect, userController.removeFromWishlist);
router.post('/move-to-cart/:productId', protect, userController.moveToCart);

module.exports = router;
