const express = require('express');
const router = express.Router();
const walletController = require('../controllers/wallet.controller');
const { protect, authorize } = require('../middleware/auth');
const { 
  idParamValidation, 
  handleValidationErrors 
} = require('../middleware/validation');

// Protected routes
router.get('/', protect, walletController.getWallet);
router.get('/transactions', protect, walletController.getTransactions);
router.post('/deposit', protect, walletController.deposit);
router.post('/withdraw', protect, walletController.withdraw);

// Seller payout routes
router.get('/payouts', protect, authorize('seller'), walletController.getPayouts);
router.post('/payouts/request', protect, authorize('seller'), walletController.requestPayout);

// Admin routes
router.get('/all', protect, authorize('admin'), walletController.getAllWallets);
router.put('/payouts/:id/process', protect, authorize('admin'), idParamValidation, handleValidationErrors, walletController.processPayout);

module.exports = router;
