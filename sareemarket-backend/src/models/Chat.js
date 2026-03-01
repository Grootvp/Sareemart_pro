const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    maxlength: 2000
  },
  type: {
    type: String,
    enum: ['text', 'image', 'video', 'product', 'order', 'file'],
    default: 'text'
  },
  attachments: [{
    url: String,
    type: String,
    name: String,
    size: Number
  }],
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: Date,
  readBy: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    readAt: { type: Date, default: Date.now }
  }],
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: Date,
  replyTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  }
}, {
  timestamps: true
});

const participantSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: {
    type: String,
    enum: ['customer', 'seller', 'admin', 'support'],
    required: true
  },
  joinedAt: {
    type: Date,
    default: Date.now
  },
  leftAt: Date,
  isActive: {
    type: Boolean,
    default: true
  },
  lastRead: Date,
  unreadCount: {
    type: Number,
    default: 0
  }
});

const chatSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['customer_support', 'shop_chat', 'order_chat', 'group'],
    required: true
  },
  title: {
    type: String,
    maxlength: 200
  },
  participants: [participantSchema],
  messages: [messageSchema],
  lastMessage: {
    content: String,
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: { type: String, default: 'text' },
    sentAt: Date
  },
  relatedOrder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  relatedShop: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shop'
  },
  relatedProduct: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  },
  isGroup: {
    type: Boolean,
    default: false
  },
  groupAvatar: String,
  admins: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  settings: {
    allowFiles: { type: Boolean, default: true },
    maxFileSize: { type: Number, default: 10 * 1024 * 1024 }, // 10MB
    muteNotifications: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  status: {
    type: String,
    enum: ['active', 'archived', 'closed'],
    default: 'active'
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
chatSchema.index({ participants: 1 });
chatSchema.index({ 'participants.user': 1 });
chatSchema.index({ type: 1 });
chatSchema.index({ status: 1 });
chatSchema.index({ updatedAt: -1 });
chatSchema.index({ relatedOrder: 1 });
chatSchema.index({ relatedShop: 1 });

// Virtual for unread count for a user
chatSchema.methods.getUnreadCount = function(userId) {
  const participant = this.participants.find(p => 
    p.user.toString() === userId.toString()
  );
  return participant ? participant.unreadCount : 0;
};

// Method to add message
chatSchema.methods.addMessage = async function(senderId, content, type = 'text', attachments = []) {
  const message = {
    sender: senderId,
    content,
    type,
    attachments
  };
  
  this.messages.push(message);
  this.lastMessage = {
    content: type === 'text' ? content : `[${type}]`,
    sender: senderId,
    type,
    sentAt: new Date()
  };
  
  // Increment unread count for other participants
  this.participants.forEach(p => {
    if (p.user.toString() !== senderId.toString() && p.isActive) {
      p.unreadCount += 1;
    }
  });
  
  await this.save();
  return this.messages[this.messages.length - 1];
};

// Method to mark as read
chatSchema.methods.markAsRead = async function(userId) {
  const participant = this.participants.find(p => 
    p.user.toString() === userId.toString()
  );
  
  if (participant) {
    participant.unreadCount = 0;
    participant.lastRead = new Date();
    
    // Mark messages as read
    this.messages.forEach(msg => {
      if (msg.sender.toString() !== userId.toString() && !msg.isRead) {
        msg.isRead = true;
        msg.readAt = new Date();
        msg.readBy.push({ user: userId });
      }
    });
    
    await this.save();
  }
};

// Method to add participant
chatSchema.methods.addParticipant = async function(userId, role = 'customer') {
  const exists = this.participants.some(p => 
    p.user.toString() === userId.toString()
  );
  
  if (!exists) {
    this.participants.push({
      user: userId,
      role,
      joinedAt: new Date()
    });
    await this.save();
  }
};

// Method to remove participant
chatSchema.methods.removeParticipant = async function(userId) {
  const participant = this.participants.find(p => 
    p.user.toString() === userId.toString()
  );
  
  if (participant) {
    participant.isActive = false;
    participant.leftAt = new Date();
    await this.save();
  }
};

// Static method to get or create chat between users
chatSchema.statics.getOrCreateChat = async function(userId1, userId2, type = 'shop_chat') {
  let chat = await this.findOne({
    type,
    isGroup: false,
    'participants.user': { $all: [userId1, userId2] },
    status: 'active'
  });
  
  if (!chat) {
    chat = await this.create({
      type,
      participants: [
        { user: userId1, role: 'customer' },
        { user: userId2, role: 'seller' }
      ]
    });
  }
  
  return chat;
};

// Static method to get user's chats
chatSchema.statics.getUserChats = function(userId, options = {}) {
  const { page = 1, limit = 20 } = options;
  
  return this.find({
    'participants.user': userId,
    'participants.isActive': true,
    status: { $in: ['active', 'archived'] }
  })
    .sort({ updatedAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('participants.user', 'name avatar')
    .populate('lastMessage.sender', 'name')
    .populate('relatedShop', 'name slug logo')
    .populate('relatedOrder', 'orderNumber status');
};

// Static method to get unread count for user
chatSchema.statics.getTotalUnreadCount = async function(userId) {
  const chats = await this.find({
    'participants.user': userId,
    'participants.isActive': true,
    status: 'active'
  });
  
  return chats.reduce((total, chat) => {
    const participant = chat.participants.find(p => 
      p.user.toString() === userId.toString()
    );
    return total + (participant ? participant.unreadCount : 0);
  }, 0);
};

module.exports = mongoose.model('Chat', chatSchema);
