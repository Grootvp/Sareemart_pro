const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chat.controller');
const { protect } = require('../middleware/auth');
const { 
  idParamValidation, 
  handleValidationErrors 
} = require('../middleware/validation');

// Protected routes
router.get('/', protect, chatController.getChats);
router.get('/unread-count', protect, chatController.getUnreadCount);
router.get('/:id', protect, idParamValidation, handleValidationErrors, chatController.getChat);
router.post('/', protect, chatController.createChat);
router.post('/:id/messages', protect, idParamValidation, handleValidationErrors, chatController.sendMessage);
router.put('/:id/read', protect, idParamValidation, handleValidationErrors, chatController.markAsRead);
router.post('/:id/participants', protect, idParamValidation, handleValidationErrors, chatController.addParticipant);
router.delete('/:id/participants/:userId', protect, idParamValidation, handleValidationErrors, chatController.removeParticipant);

module.exports = router;
