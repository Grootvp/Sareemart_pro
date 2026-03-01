const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller');
const { protect } = require('../middleware/auth');

// Protected routes
router.get('/', protect, cartController.getCart);
router.post('/add', protect, cartController.addItem);
router.put('/update', protect, cartController.updateQuantity);
router.delete('/remove/:productId', protect, cartController.removeItem);
router.delete('/clear', protect, cartController.clearCart);
router.post('/apply-coupon', protect, cartController.applyCoupon);
router.delete('/remove-coupon', protect, cartController.removeCoupon);

module.exports = router;
