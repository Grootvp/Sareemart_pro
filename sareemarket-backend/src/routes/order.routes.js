const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { protect, authorize } = require('../middleware/auth');
const {
  idParamValidation,
  handleValidationErrors,
  createOrderValidation
} = require('../middleware/validation');

// Protected routes
router.get('/', protect, orderController.getOrders);
router.get('/stats', protect, authorize('admin'), orderController.getOrderStats);
// Public routes
router.get('/:id/track', orderController.trackOrder);

router.get('/:id', protect, idParamValidation, handleValidationErrors, orderController.getOrder);
router.post('/', protect, createOrderValidation, handleValidationErrors, orderController.createOrder);
router.put('/:id/status', protect, idParamValidation, handleValidationErrors, orderController.updateStatus);
router.put('/:id/cancel', protect, idParamValidation, handleValidationErrors, orderController.cancelOrder);
router.post('/:id/tracking', protect, authorize('admin', 'seller'), idParamValidation, handleValidationErrors, orderController.addTracking);

module.exports = router;
