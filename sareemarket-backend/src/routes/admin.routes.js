const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { protect, authorize } = require('../middleware/auth');

// All routes are protected and require admin access
router.use(protect, authorize('admin'));

// Dashboard
router.get('/dashboard', adminController.getDashboardStats);
router.get('/sales-chart', adminController.getSalesChart);
router.get('/orders-chart', adminController.getOrdersChart);
router.get('/analytics/categories', adminController.getCategoryStats);
router.get('/analytics/vendors', adminController.getVendorPerformance);
router.get('/analytics/payment-methods', adminController.getPaymentMethodStats);

// Users management
router.get('/users', adminController.getAllUsers);
router.post('/users', adminController.createUser);
router.put('/users/:id/status', adminController.updateUserStatus);
router.delete('/users/:id', adminController.deleteUser);

// Shops management
router.post('/shops', adminController.createShop);
router.get('/shops/pending', adminController.getPendingShops);
router.put('/shops/:id/verify', adminController.verifyShop);

// Products management
router.get('/products/pending', adminController.getPendingProducts);
router.put('/products/:id/approve', adminController.approveProduct);
router.get('/products', adminController.getAllProducts);
router.get('/products/:id', adminController.getProduct);
router.put('/products/:id', adminController.updateProduct);
router.delete('/products/:id', adminController.deleteProduct);

// Orders management
router.get('/orders/recent', adminController.getRecentOrders);
router.put('/orders/:id/refund', adminController.processRefund);
router.get('/orders', adminController.getAllOrders);
router.get('/orders/:id', adminController.getOrder);
router.put('/orders/:id', adminController.updateOrder);

// Reports & Analytics
router.get('/reports/sales', adminController.getSalesReport);
router.get('/reports/products', adminController.getProductsReport);
router.get('/reports/shops', adminController.getShopsReport);

// Content Moderation (Flags)
router.get('/flags', adminController.getFlags);
router.get('/flags/:id', adminController.getFlag);
router.put('/flags/:id', adminController.updateFlagStatus);
router.delete('/flags/:id', adminController.deleteFlag);

// Settings
router.get('/settings', adminController.getSettings);
router.put('/settings', adminController.updateSettings);

module.exports = router;
