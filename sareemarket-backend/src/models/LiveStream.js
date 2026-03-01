const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  message: {
    type: String,
    required: true,
    maxlength: 500
  },
  type: {
    type: String,
    enum: ['text', 'product_inquiry', 'order', 'reaction'],
    default: 'text'
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

const viewerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  socketId: String,
  joinedAt: {
    type: Date,
    default: Date.now
  },
  leftAt: Date,
  isAnonymous: {
    type: Boolean,
    default: true
  }
});

const liveStreamSchema = new mongoose.Schema({
  shop: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shop',
    required: true
  },
  host: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  description: {
    type: String,
    maxlength: 1000
  },
  thumbnail: String,
  streamKey: {
    type: String,
    unique: true,
    sparse: true
  },
  playbackUrl: String,
  status: {
    type: String,
    enum: ['scheduled', 'live', 'ended', 'cancelled'],
    default: 'scheduled'
  },
  scheduledAt: Date,
  startedAt: Date,
  endedAt: Date,
  duration: {
    type: Number,
    default: 0
  },
  viewers: {
    current: { type: Number, default: 0 },
    max: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  viewerList: [viewerSchema],
  products: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    featured: { type: Boolean, default: false },
    discount: Number,
    addedAt: { type: Date, default: Date.now }
  }],
  chatMessages: [chatMessageSchema],
  chatEnabled: {
    type: Boolean,
    default: true
  },
  chatSlowMode: {
    enabled: { type: Boolean, default: false },
    delay: { type: Number, default: 5 } // seconds
  },
  settings: {
    allowAnonymous: { type: Boolean, default: true },
    requireFollow: { type: Boolean, default: false },
    maxDuration: { type: Number, default: 3600 } // seconds
  },
  analytics: {
    peakViewers: { type: Number, default: 0 },
    totalMessages: { type: Number, default: 0 },
    productClicks: { type: Number, default: 0 },
    ordersGenerated: { type: Number, default: 0 },
    revenue: { type: Number, default: 0 }
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  tags: [String]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
liveStreamSchema.index({ shop: 1 });
liveStreamSchema.index({ status: 1 });
liveStreamSchema.index({ scheduledAt: 1 });
liveStreamSchema.index({ startedAt: -1 });
liveStreamSchema.index({ isFeatured: 1 });
liveStreamSchema.index({ tags: 1 });

// Pre-save middleware to generate stream key
liveStreamSchema.pre('save', function(next) {
  if (!this.streamKey && this.isNew) {
    this.streamKey = `stream_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  next();
});

// Virtual for is live
liveStreamSchema.virtual('isLive').get(function() {
  return this.status === 'live';
});

// Method to start stream
liveStreamSchema.methods.start = async function() {
  this.status = 'live';
  this.startedAt = new Date();
  await this.save();
};

// Method to end stream
liveStreamSchema.methods.end = async function() {
  this.status = 'ended';
  this.endedAt = new Date();
  if (this.startedAt) {
    this.duration = Math.floor((this.endedAt - this.startedAt) / 1000);
  }
  await this.save();
};

// Method to add viewer
liveStreamSchema.methods.addViewer = async function(socketId, userId = null) {
  const existingViewer = this.viewerList.find(v => v.socketId === socketId);
  if (!existingViewer) {
    this.viewerList.push({
      socketId,
      user: userId,
      isAnonymous: !userId
    });
    this.viewers.current += 1;
    this.viewers.total += 1;
    if (this.viewers.current > this.viewers.max) {
      this.viewers.max = this.viewers.current;
    }
    await this.save();
  }
};

// Method to remove viewer
liveStreamSchema.methods.removeViewer = async function(socketId) {
  const viewer = this.viewerList.find(v => v.socketId === socketId);
  if (viewer) {
    viewer.leftAt = new Date();
    this.viewers.current = Math.max(0, this.viewers.current - 1);
    await this.save();
  }
};

// Method to add chat message
liveStreamSchema.methods.addChatMessage = async function(userId, message, type = 'text') {
  this.chatMessages.push({
    user: userId,
    message,
    type
  });
  this.analytics.totalMessages += 1;
  await this.save();
  return this.chatMessages[this.chatMessages.length - 1];
};

// Method to add product
liveStreamSchema.methods.addProduct = async function(productId, featured = false, discount = null) {
  const existingProduct = this.products.find(p => p.product.toString() === productId);
  if (!existingProduct) {
    this.products.push({
      product: productId,
      featured,
      discount
    });
    await this.save();
  }
};

// Static method to get live streams
liveStreamSchema.statics.getLive = function() {
  return this.find({ status: 'live' })
    .populate('shop', 'name slug logo')
    .populate('host', 'name avatar')
    .populate('products.product', 'name images basePrice')
    .sort({ viewers: -1 });
};

// Static method to get upcoming streams
liveStreamSchema.statics.getUpcoming = function(limit = 10) {
  return this.find({ 
    status: 'scheduled',
    scheduledAt: { $gte: new Date() }
  })
    .populate('shop', 'name slug logo')
    .sort({ scheduledAt: 1 })
    .limit(limit);
};

// Static method to get shop streams
liveStreamSchema.statics.getShopStreams = function(shopId, options = {}) {
  const { page = 1, limit = 10, status } = options;
  const query = { shop: shopId };
  if (status) query.status = status;
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
};

module.exports = mongoose.model('LiveStream', liveStreamSchema);
