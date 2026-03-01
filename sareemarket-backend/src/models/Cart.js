const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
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
    min: 1,
    default: 1
  },
  price: {
    type: Number,
    required: true
  },
  addedAt: {
    type: Date,
    default: Date.now
  },
  notes: String
});

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [cartItemSchema],
  coupon: {
    code: String,
    discount: Number,
    type: { type: String, enum: ['percentage', 'fixed_amount'] }
  },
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
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
cartSchema.index({ user: 1 });

// Pre-save middleware to calculate totals
cartSchema.pre('save', function(next) {
  this.subtotal = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Apply coupon discount
  if (this.coupon && this.coupon.discount) {
    if (this.coupon.type === 'percentage') {
      this.discount = (this.subtotal * this.coupon.discount) / 100;
    } else {
      this.discount = this.coupon.discount;
    }
  }
  
  // Calculate tax (assuming 5% GST for simplicity)
  this.tax = (this.subtotal - this.discount) * 0.05;
  
  // Calculate shipping (free above ₹999)
  const afterDiscount = this.subtotal - this.discount;
  this.shipping = afterDiscount >= 999 ? 0 : 99;
  
  // Calculate total
  this.total = afterDiscount + this.tax + this.shipping;
  this.lastUpdated = new Date();
  
  next();
});

// Virtual for item count
cartSchema.virtual('itemCount').get(function() {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

// Virtual for unique shop count
cartSchema.virtual('shopCount').get(function() {
  return new Set(this.items.map(item => item.product?.shop?.toString())).size;
});

// Method to add item
cartSchema.methods.addItem = async function(product, variant, quantity = 1) {
  const existingItem = this.items.find(item => 
    item.product.toString() === product._id.toString() && 
    item.variant?.sku === variant?.sku
  );
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    this.items.push({
      product: product._id,
      variant: variant ? {
        sku: variant.sku,
        name: variant.name,
        options: variant.options
      } : undefined,
      quantity,
      price: variant ? variant.price : product.basePrice
    });
  }
  
  await this.save();
};

// Method to remove item
cartSchema.methods.removeItem = async function(productId, variantSku) {
  this.items = this.items.filter(item => 
    !(item.product.toString() === productId && item.variant?.sku === variantSku)
  );
  await this.save();
};

// Method to update quantity
cartSchema.methods.updateQuantity = async function(productId, variantSku, quantity) {
  const item = this.items.find(item => 
    item.product.toString() === productId && 
    item.variant?.sku === variantSku
  );
  
  if (item) {
    if (quantity <= 0) {
      return this.removeItem(productId, variantSku);
    }
    item.quantity = quantity;
    await this.save();
  }
};

// Method to clear cart
cartSchema.methods.clear = async function() {
  this.items = [];
  this.coupon = undefined;
  await this.save();
};

// Method to apply coupon
cartSchema.methods.applyCoupon = async function(code, discount, type) {
  this.coupon = { code, discount, type };
  await this.save();
};

// Method to remove coupon
cartSchema.methods.removeCoupon = async function() {
  this.coupon = undefined;
  await this.save();
};

// Static method to get or create cart
cartSchema.statics.getOrCreate = async function(userId) {
  let cart = await this.findOne({ user: userId });
  if (!cart) {
    cart = await this.create({ user: userId, items: [] });
  }
  return cart;
};

module.exports = mongoose.model('Cart', cartSchema);
