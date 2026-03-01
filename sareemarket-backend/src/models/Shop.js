const mongoose = require('mongoose');
const slugify = require('slugify');

const businessHoursSchema = new mongoose.Schema({
  open: { type: String, default: '09:00' },
  close: { type: String, default: '18:00' },
  closed: { type: Boolean, default: false }
});

const shopSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a shop name'],
    trim: true,
    maxlength: [100, 'Shop name cannot exceed 100 characters']
  },
  slug: {
    type: String,
    unique: true,
    index: true
  },
  description: {
    type: String,
    required: [true, 'Please provide a shop description'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  logo: {
    type: String,
    default: ''
  },
  banner: {
    type: String,
    default: ''
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'suspended', 'closed'],
    default: 'pending'
  },
  verificationStatus: {
    type: String,
    enum: ['unverified', 'pending', 'verified', 'rejected'],
    default: 'unverified'
  },
  verificationDocuments: [{
    type: { type: String, enum: ['gst', 'pan', 'aadhar', 'business_license', 'other'] },
    url: String,
    verifiedAt: Date,
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
  }],
  rating: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 }
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  totalSales: {
    type: Number,
    default: 0
  },
  totalRevenue: {
    type: Number,
    default: 0
  },
  totalProducts: {
    type: Number,
    default: 0
  },
  followers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  followerCount: {
    type: Number,
    default: 0
  },
  categories: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  }],
  address: {
    type: { type: String, enum: ['home', 'work', 'other'], default: 'work' },
    name: String,
    phone: String,
    addressLine1: { type: String, required: true },
    addressLine2: String,
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    country: { type: String, default: 'India' },
    landmark: String
  },
  contactInfo: {
    email: { type: String, required: true },
    phone: { type: String, required: true },
    whatsapp: String,
    website: String,
    facebook: String,
    instagram: String,
    twitter: String
  },
  businessHours: {
    monday: businessHoursSchema,
    tuesday: businessHoursSchema,
    wednesday: businessHoursSchema,
    thursday: businessHoursSchema,
    friday: businessHoursSchema,
    saturday: businessHoursSchema,
    sunday: { ...businessHoursSchema.obj, closed: { type: Boolean, default: true } }
  },
  policies: {
    returnPolicy: { type: String, default: '7-day return policy' },
    shippingPolicy: { type: String, default: 'Free shipping on orders above ₹999' },
    cancellationPolicy: { type: String, default: 'Order can be cancelled within 24 hours' }
  },
  isWholesale: {
    type: Boolean,
    default: false
  },
  minOrderAmount: {
    type: Number,
    default: 0
  },
  wholesaleDiscount: {
    type: Number,
    default: 0
  },
  gstNumber: {
    type: String,
    default: ''
  },
  panNumber: {
    type: String,
    default: ''
  },
  bankDetails: {
    accountHolder: String,
    accountNumber: String,
    bankName: String,
    ifscCode: String,
    branchName: String
  },
  commissionRate: {
    type: Number,
    default: 10 // percentage
  },
  payoutSchedule: {
    type: String,
    enum: ['daily', 'weekly', 'biweekly', 'monthly'],
    default: 'weekly'
  },
  analytics: {
    views: { type: Number, default: 0 },
    uniqueVisitors: { type: Number, default: 0 },
    conversionRate: { type: Number, default: 0 }
  },
  featuredUntil: Date,
  isFeatured: {
    type: Boolean,
    default: false
  },
  suspendedReason: String,
  suspendedAt: Date,
  closedAt: Date,
  notes: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
shopSchema.index({ name: 'text', description: 'text' });
shopSchema.index({ slug: 1 });
shopSchema.index({ status: 1, verificationStatus: 1 });
shopSchema.index({ categories: 1 });
shopSchema.index({ 'rating.average': -1 });
shopSchema.index({ createdAt: -1 });

// Pre-save middleware to generate slug
shopSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true }) + '-' + Date.now().toString(36);
  }
  next();
});

// Virtual for shop URL
shopSchema.virtual('shopUrl').get(function() {
  return `/shop/${this.slug}`;
});

// Virtual for products
shopSchema.virtual('products', {
  ref: 'Product',
  localField: '_id',
  foreignField: 'shop'
});

// Method to update rating
shopSchema.methods.updateRating = async function(newRating) {
  const currentTotal = this.rating.average * this.rating.count;
  this.rating.count += 1;
  this.rating.average = (currentTotal + newRating) / this.rating.count;
  await this.save();
};

// Method to increment sales
shopSchema.methods.incrementSales = async function(amount) {
  this.totalSales += 1;
  this.totalRevenue += amount;
  await this.save();
};

// Static method to get featured shops
shopSchema.statics.getFeatured = function(limit = 10) {
  return this.find({ isFeatured: true, status: 'active' })
    .sort({ featuredUntil: -1 })
    .limit(limit)
    .populate('owner', 'name avatar');
};

// Static method to get top rated shops
shopSchema.statics.getTopRated = function(limit = 10) {
  return this.find({ status: 'active', verificationStatus: 'verified' })
    .sort({ 'rating.average': -1, 'rating.count': -1 })
    .limit(limit)
    .populate('owner', 'name avatar');
};

module.exports = mongoose.model('Shop', shopSchema);
