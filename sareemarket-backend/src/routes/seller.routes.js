const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { protect, authorize } = require('../middleware/auth');

// All seller routes require authentication and seller/admin role
router.use(protect, authorize('seller', 'admin'));

// GET /api/seller/products/:id — fetch product details with analytics
router.get('/products/:id', productController.getSellerProduct);

module.exports = router;
