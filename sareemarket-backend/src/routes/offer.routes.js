const express = require('express');
const router = express.Router();
const offerController = require('../controllers/offer.controller');
const { protect, authorize } = require('../middleware/auth');
const {
  idParamValidation,
  handleValidationErrors,
  createOfferValidation
} = require('../middleware/validation');

// Public routes
router.get('/', offerController.getOffers);
router.get('/active', offerController.getActiveOffers);
router.post('/validate', offerController.validateOffer);

// Protected routes (Admin or Seller)
router.post('/', protect, authorize('admin', 'seller'), createOfferValidation, handleValidationErrors, offerController.createOffer);
router.get('/:id', protect, authorize('admin', 'seller'), idParamValidation, handleValidationErrors, offerController.getOffer);
router.put('/:id', protect, authorize('admin', 'seller'), idParamValidation, handleValidationErrors, offerController.updateOffer);
router.delete('/:id', protect, authorize('admin', 'seller'), idParamValidation, handleValidationErrors, offerController.deleteOffer);

module.exports = router;
