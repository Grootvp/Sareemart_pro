const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide an offer name'],
    trim: true
  },
  code: {
    type: String,
    required: [true, 'Please provide an offer code'],
    unique: true,
    uppercase: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['percentage', 'fixed_amount', 'free_shipping', 'buy_x_get_y'],
    required: true
  },
  value: {
    type: Number,
    required: true,
    min: 0
  },
  minOrderAmount: {
    type: Number,
    default: 0
  },
  maxDiscount: {
    type: Number,
    default: null
  },
  usageLimit: {
    type: Number,
    default: null
  },
  usageCount: {
    type: Number,
    default: 0
  },
  perUserLimit: {
    type: Number,
    default: 1
  },
  usedBy: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    count: { type: Number, default: 0 },
    lastUsed: Date
  }],
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  applicableTo: {
    type: String,
    enum: ['all', 'specific_products', 'specific_categories', 'specific_shops'],
    default: 'all'
  },
  products: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  categories: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  }],
  shops: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shop'
  }],
  excludedProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  showOnStore: {
    type: Boolean,
    default: true
  },
  autoApply: {
    type: Boolean,
    default: false
  },
  stackable: {
    type: Boolean,
    default: false
  },
  priority: {
    type: Number,
    default: 0
  },
  bannerImage: String,
  termsAndConditions: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
offerSchema.index({ code: 1 });
offerSchema.index({ isActive: 1, startDate: 1, endDate: 1 });
offerSchema.index({ applicableTo: 1 });
offerSchema.index({ priority: -1 });

// Virtual for is valid
offerSchema.virtual('isValid').get(function() {
  const now = new Date();
  return this.isActive && 
         now >= this.startDate && 
         now <= this.endDate &&
         (!this.usageLimit || this.usageCount < this.usageLimit);
});

// Virtual for usage percentage
offerSchema.virtual('usagePercentage').get(function() {
  if (!this.usageLimit) return 0;
  return Math.round((this.usageCount / this.usageLimit) * 100);
});

// Method to check if user can use
offerSchema.methods.canUserUse = function(userId) {
  const userUsage = this.usedBy.find(u => u.user.toString() === userId.toString());
  return !userUsage || userUsage.count < this.perUserLimit;
};

// Method to apply offer
offerSchema.methods.apply = async function(userId, orderAmount) {
  if (!this.isValid) {
    throw new Error('Offer is not valid');
  }
  
  if (orderAmount < this.minOrderAmount) {
    throw new Error(`Minimum order amount of ₹${this.minOrderAmount} required`);
  }
  
  if (!this.canUserUse(userId)) {
    throw new Error('Usage limit exceeded for this user');
  }
  
  let discount = 0;
  
  if (this.type === 'percentage') {
    discount = (orderAmount * this.value) / 100;
    if (this.maxDiscount) {
      discount = Math.min(discount, this.maxDiscount);
    }
  } else if (this.type === 'fixed_amount') {
    discount = Math.min(this.value, orderAmount);
  } else if (this.type === 'free_shipping') {
    discount = 0; // Shipping will be handled separately
  }
  
  return discount;
};

// Method to increment usage
offerSchema.methods.incrementUsage = async function(userId) {
  this.usageCount += 1;
  
  const userIndex = this.usedBy.findIndex(u => u.user.toString() === userId.toString());
  if (userIndex >= 0) {
    this.usedBy[userIndex].count += 1;
    this.usedBy[userIndex].lastUsed = new Date();
  } else {
    this.usedBy.push({ user: userId, count: 1, lastUsed: new Date() });
  }
  
  await this.save();
};

// Static method to get active offers
offerSchema.statics.getActive = function() {
  const now = new Date();
  return this.find({
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
    $or: [
      { usageLimit: null },
      { $expr: { $lt: ['$usageCount', '$usageLimit'] } }
    ]
  }).sort({ priority: -1 });
};

// Static method to validate code
offerSchema.statics.validateCode = async function(code, userId, orderAmount, items = []) {
  const offer = await this.findOne({ code: code.toUpperCase() });
  
  if (!offer) {
    return { valid: false, message: 'Invalid offer code' };
  }
  
  if (!offer.isValid) {
    return { valid: false, message: 'Offer is not valid or has expired' };
  }
  
  if (orderAmount < offer.minOrderAmount) {
    return { valid: false, message: `Minimum order amount of ₹${offer.minOrderAmount} required` };
  }
  
  if (!offer.canUserUse(userId)) {
    return { valid: false, message: 'You have already used this offer' };
  }
  
  // Check applicability
  if (offer.applicableTo === 'specific_products' && items.length > 0) {
    const applicableItems = items.filter(item => 
      offer.products.some(p => p.toString() === item.product.toString())
    );
    if (applicableItems.length === 0) {
      return { valid: false, message: 'Offer not applicable to items in cart' };
    }
  }
  
  return { valid: true, offer };
};

module.exports = mongoose.model('Offer', offerSchema);
