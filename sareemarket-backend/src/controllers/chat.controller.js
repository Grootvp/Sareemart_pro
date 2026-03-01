const { Chat, User } = require('../models');
const logger = require('../utils/logger');

// @desc    Get user's chats
// @route   GET /api/chats
// @access  Private
exports.getChats = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const chats = await Chat.getUserChats(req.user.id, { page, limit });

    const total = await Chat.countDocuments({
      'participants.user': req.user.id,
      'participants.isActive': true
    });

    res.json({
      success: true,
      data: {
        chats,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get chats error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get unread count
// @route   GET /api/chats/unread-count
// @access  Private
exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Chat.getTotalUnreadCount(req.user.id);

    res.json({
      success: true,
      data: { count }
    });
  } catch (error) {
    logger.error(`Get unread count error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single chat
// @route   GET /api/chats/:id
// @access  Private
exports.getChat = async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.id)
      .populate('participants.user', 'name avatar')
      .populate('messages.sender', 'name avatar')
      .populate('relatedShop', 'name slug logo')
      .populate('relatedOrder', 'orderNumber status');

    if (!chat) {
      return res.status(404).json({
        success: false,
        error: 'Chat not found'
      });
    }

    // Check if user is participant
    const isParticipant = chat.participants.some(
      p => p.user._id.toString() === req.user.id && p.isActive
    );

    if (!isParticipant && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this chat'
      });
    }

    res.json({
      success: true,
      data: { chat }
    });
  } catch (error) {
    logger.error(`Get chat error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create chat
// @route   POST /api/chats
// @access  Private
exports.createChat = async (req, res) => {
  try {
    const { type, participants, title, relatedOrder, relatedShop, relatedProduct } = req.body;

    // Check if chat already exists for order
    if (relatedOrder) {
      const existingChat = await Chat.findOne({
        type,
        relatedOrder,
        'participants.user': { $all: [req.user.id, ...participants] }
      });

      if (existingChat) {
        return res.json({
          success: true,
          data: { chat: existingChat }
        });
      }
    }

    const chat = await Chat.create({
      type,
      title,
      participants: [
        { user: req.user.id, role: 'customer' },
        ...participants.map(p => ({ user: p, role: 'seller' }))
      ],
      relatedOrder,
      relatedShop,
      relatedProduct
    });

    await chat.populate('participants.user', 'name avatar');

    res.status(201).json({
      success: true,
      message: 'Chat created successfully',
      data: { chat }
    });
  } catch (error) {
    logger.error(`Create chat error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Send message
// @route   POST /api/chats/:id/messages
// @access  Private
exports.sendMessage = async (req, res) => {
  try {
    const { content, type = 'text', attachments } = req.body;

    const chat = await Chat.findById(req.params.id);

    if (!chat) {
      return res.status(404).json({
        success: false,
        error: 'Chat not found'
      });
    }

    // Check if user is participant
    const isParticipant = chat.participants.some(
      p => p.user.toString() === req.user.id && p.isActive
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to send messages in this chat'
      });
    }

    const message = await chat.addMessage(req.user.id, content, type, attachments);

    await message.populate('sender', 'name avatar');

    // Emit to chat room via socket
    if (req.io) {
      req.io.to(`chat_${chat._id}`).emit('new_message', message);
    }

    res.json({
      success: true,
      message: 'Message sent',
      data: { message }
    });
  } catch (error) {
    logger.error(`Send message error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Mark chat as read
// @route   PUT /api/chats/:id/read
// @access  Private
exports.markAsRead = async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.id);

    if (!chat) {
      return res.status(404).json({
        success: false,
        error: 'Chat not found'
      });
    }

    await chat.markAsRead(req.user.id);

    res.json({
      success: true,
      message: 'Chat marked as read'
    });
  } catch (error) {
    logger.error(`Mark as read error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Add participant
// @route   POST /api/chats/:id/participants
// @access  Private
exports.addParticipant = async (req, res) => {
  try {
    const { userId, role = 'customer' } = req.body;

    const chat = await Chat.findById(req.params.id);

    if (!chat) {
      return res.status(404).json({
        success: false,
        error: 'Chat not found'
      });
    }

    // Only admins can add participants
    if (!chat.admins.includes(req.user.id) && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to add participants'
      });
    }

    await chat.addParticipant(userId, role);

    res.json({
      success: true,
      message: 'Participant added'
    });
  } catch (error) {
    logger.error(`Add participant error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Remove participant
// @route   DELETE /api/chats/:id/participants/:userId
// @access  Private
exports.removeParticipant = async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.id);

    if (!chat) {
      return res.status(404).json({
        success: false,
        error: 'Chat not found'
      });
    }

    // Only admins can remove participants
    if (!chat.admins.includes(req.user.id) && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to remove participants'
      });
    }

    await chat.removeParticipant(req.params.userId);

    res.json({
      success: true,
      message: 'Participant removed'
    });
  } catch (error) {
    logger.error(`Remove participant error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
