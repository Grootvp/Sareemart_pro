const express = require('express');
const router = express.Router();
const liveStreamController = require('../controllers/liveStream.controller');
const { protect, authorize } = require('../middleware/auth');
const {
  idParamValidation,
  handleValidationErrors
} = require('../middleware/validation');

// Public routes
router.get('/', liveStreamController.getStreams);
router.get('/live', liveStreamController.getLiveStreams);
router.get('/upcoming', liveStreamController.getUpcomingStreams);
router.get('/:id', idParamValidation, handleValidationErrors, liveStreamController.getStream);

// Protected routes
router.post('/', protect, authorize('seller', 'admin'), liveStreamController.createStream);
router.put('/:id', protect, authorize('seller'), idParamValidation, handleValidationErrors, liveStreamController.updateStream);
router.delete('/:id', protect, authorize('seller', 'admin'), idParamValidation, handleValidationErrors, liveStreamController.deleteStream);
router.post('/:id/start', protect, authorize('seller'), idParamValidation, handleValidationErrors, liveStreamController.startStream);
router.post('/:id/end', protect, authorize('seller'), idParamValidation, handleValidationErrors, liveStreamController.endStream);
router.post('/:id/products', protect, authorize('seller'), idParamValidation, handleValidationErrors, liveStreamController.addProduct);
router.delete('/:id/products/:productId', protect, authorize('seller'), idParamValidation, handleValidationErrors, liveStreamController.removeProduct);

module.exports = router;
