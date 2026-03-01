const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  variant: {
    sku: String,
    name: String,
    options: [{
      name: String,
      value: String
    }]
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  total: {
    type: Number,
    required: true,
    min: 0
  },
  tax: {
    type: Number,
    default: 0
  },
  discount: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned', 'refunded'],
    default: 'pending'
  },
  shop: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shop',
    required: true
  }
});

const addressSchema = new mongoose.Schema({
  type: { type: String, enum: ['home', 'work', 'other'], default: 'home' },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  addressLine1: { type: String, required: true },
  addressLine2: String,
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  country: { type: String, default: 'India' },
  landmark: String
});

const timelineSchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['order_placed', 'payment_pending', 'payment_confirmed', 'order_confirmed',
      'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered',
      'cancelled', 'return_requested', 'return_approved', 'returned', 'refunded'],
    required: true
  },
  description: String,
  timestamp: { type: Date, default: Date.now },
  metadata: mongoose.Schema.Types.Mixed
});

const paymentSchema = new mongoose.Schema({
  method: {
    type: String,
    enum: ['cod', 'upi', 'credit_card', 'debit_card', 'net_banking', 'wallet', 'emi'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded', 'partially_refunded'],
    default: 'pending'
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'INR'
  },
  gateway: String,
  transactionId: String,
  gatewayResponse: mongoose.Schema.Types.Mixed,
  paidAt: Date,
  refundedAt: Date,
  refundAmount: Number
});

const shipmentSchema = new mongoose.Schema({
  carrier: String,
  trackingNumber: String,
  trackingUrl: String,
  status: {
    type: String,
    enum: ['pending', 'label_created', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed'],
    default: 'pending'
  },
  items: [String], // Order item IDs
  weight: Number,
  dimensions: {
    length: Number,
    width: Number,
    height: Number,
    unit: String
  },
  shippedAt: Date,
  deliveredAt: Date,
  estimatedDelivery: Date,
  shippingCost: Number,
  notes: String
});

const offerAppliedSchema = new mongoose.Schema({
  offer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Offer'
  },
  name: String,
  code: String,
  discount: Number,
  type: { type: String, enum: ['percentage', 'fixed_amount'] }
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [orderItemSchema],
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned', 'refunded'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded', 'partially_refunded'],
    default: 'pending'
  },
  fulfillmentStatus: {
    type: String,
    enum: ['unfulfilled', 'partial', 'fulfilled'],
    default: 'unfulfilled'
  },
  shippingAddress: addressSchema,
  billingAddress: addressSchema,
  subtotal: {
    type: Number,
    default: 0
  },
  discount: {
    type: Number,
    default: 0
  },
  tax: {
    type: Number,
    default: 0
  },
  shipping: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    default: 0
  },
  currency: {
    type: String,
    default: 'INR'
  },
  timeline: [timelineSchema],
  payments: [paymentSchema],
  shipments: [shipmentSchema],
  refunds: [{
    amount: Number,
    reason: String,
    status: { type: String, enum: ['pending', 'approved', 'rejected', 'processed'] },
    processedAt: Date,
    processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  offersApplied: [offerAppliedSchema],
  notes: String,
  customerNotes: String,
  internalNotes: String,
  ipAddress: String,
  userAgent: String,
  cancelledAt: Date,
  cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  cancellationReason: String,
  deliveredAt: Date
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ user: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ 'items.shop': 1 });

// Pre-save middleware to generate order number
orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const date = new Date();
    const prefix = 'SM';
    const year = date.getFullYear();
    const random = Math.floor(Math.random() * 9000) + 1000;
    this.orderNumber = `${prefix}-${year}-${random}`;
  }
  next();
});

// Virtual for item count
orderSchema.virtual('itemCount').get(function () {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

// Virtual for shops involved
orderSchema.virtual('shops').get(function () {
  if (!this.items) return [];
  return [...new Set(this.items.map(item => item.shop?.toString()))].filter(Boolean);
});

// Method to update status
orderSchema.methods.updateStatus = async function (status, description, metadata = {}) {
  this.status = status;
  this.timeline.push({
    status,
    description,
    metadata,
    timestamp: new Date()
  });

  if (status === 'delivered') {
    this.deliveredAt = new Date();
    this.fulfillmentStatus = 'fulfilled';
  }

  await this.save();
};

// Static method to get user's orders
orderSchema.statics.getUserOrders = function (userId, options = {}) {
  const { page = 1, limit = 10, status } = options;
  const query = { user: userId };
  if (status) query.status = status;

  return this.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('items.product', 'name images slug');
};

// Static method to get shop orders
orderSchema.statics.getShopOrders = function (shopId, options = {}) {
  const { page = 1, limit = 10, status } = options;
  const query = { 'items.shop': shopId };
  if (status) query.status = status;

  return this.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('user', 'name email phone')
    .populate('items.product', 'name images');
};

module.exports = mongoose.model('Order', orderSchema);
