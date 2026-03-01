const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const { protect } = require('../middleware/auth');
const { 
  idParamValidation, 
  handleValidationErrors 
} = require('../middleware/validation');

// Protected routes
router.get('/', protect, notificationController.getNotifications);
router.get('/unread-count', protect, notificationController.getUnreadCount);
router.put('/:id/read', protect, idParamValidation, handleValidationErrors, notificationController.markAsRead);
router.put('/read-all', protect, notificationController.markAllAsRead);
router.delete('/:id', protect, idParamValidation, handleValidationErrors, notificationController.deleteNotification);

module.exports = router;
