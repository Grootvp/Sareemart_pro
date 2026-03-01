const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['order', 'payment', 'shipment', 'review', 'shop', 'offer', 'system', 'chat', 'livestream'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  image: String,
  actionUrl: String,
  actionText: String,
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: Date,
  isDeleted: {
    type: Boolean,
    default: false
  },
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  },
  sentVia: [{
    type: String,
    enum: ['push', 'email', 'sms', 'in_app']
  }],
  expiresAt: Date
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
notificationSchema.index({ user: 1, isRead: 1 });
notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ isDeleted: 1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Pre-save middleware
notificationSchema.pre('save', function(next) {
  if (this.isModified('isRead') && this.isRead && !this.readAt) {
    this.readAt = new Date();
  }
  next();
});

// Method to mark as read
notificationSchema.methods.markAsRead = async function() {
  this.isRead = true;
  this.readAt = new Date();
  await this.save();
};

// Method to mark as deleted
notificationSchema.methods.markAsDeleted = async function() {
  this.isDeleted = true;
  await this.save();
};

// Static method to create notification
notificationSchema.statics.createNotification = async function(data) {
  const notification = await this.create(data);
  
  // Emit to user's socket room if io is available
  if (global.io) {
    global.io.to(`user_${data.user}`).emit('notification', notification);
  }
  
  return notification;
};

// Static method to get user notifications
notificationSchema.statics.getUserNotifications = function(userId, options = {}) {
  const { page = 1, limit = 20, unreadOnly = false } = options;
  
  const query = { 
    user: userId, 
    isDeleted: false 
  };
  
  if (unreadOnly) {
    query.isRead = false;
  }
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
};

// Static method to get unread count
notificationSchema.statics.getUnreadCount = function(userId) {
  return this.countDocuments({ 
    user: userId, 
    isRead: false, 
    isDeleted: false 
  });
};

// Static method to mark all as read
notificationSchema.statics.markAllAsRead = async function(userId) {
  return this.updateMany(
    { user: userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
};

// Static method to send bulk notifications
notificationSchema.statics.sendBulk = async function(userIds, notificationData) {
  const notifications = userIds.map(userId => ({
    ...notificationData,
    user: userId
  }));
  
  const created = await this.insertMany(notifications);
  
  // Emit to all users
  if (global.io) {
    userIds.forEach(userId => {
      global.io.to(`user_${userId}`).emit('notification', {
        type: 'bulk',
        count: created.length
      });
    });
  }
  
  return created;
};

module.exports = mongoose.model('Notification', notificationSchema);
