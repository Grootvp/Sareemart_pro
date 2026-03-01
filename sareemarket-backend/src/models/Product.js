const mongoose = require('mongoose');
const slugify = require('slugify');

const variantSchema = new mongoose.Schema({
  sku: {
    type: String,
    required: true,
    unique: true
  },
  name: String,
  options: [{
    name: String,
    value: String
  }],
  price: {
    type: Number,
    required: true,
    min: 0
  },
  compareAtPrice: {
    type: Number,
    min: 0
  },
  costPrice: {
    type: Number,
    min: 0
  },
  inventory: {
    quantity: { type: Number, default: 0, min: 0 },
    reserved: { type: Number, default: 0, min: 0 },
    available: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 5 }
  },
  weight: Number,
  dimensions: {
    length: Number,
    width: Number,
    height: Number,
    unit: { type: String, enum: ['cm', 'inch', 'm'], default: 'cm' }
  },
  barcode: String,
  isActive: { type: Boolean, default: true },
  isDefault: { type: Boolean, default: false },
  imageIndex: { type: Number, default: 0 }
});

const imageSchema = new mongoose.Schema({
  url: {
    type: String,
    required: true
  },
  alt: String,
  isPrimary: { type: Boolean, default: false },
  order: { type: Number, default: 0 }
});

const videoSchema = new mongoose.Schema({
  url: { type: String, required: true },
  thumbnail: String,
  title: String,
  duration: Number,
  order: { type: Number, default: 0 }
});

const attributeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  value: { type: String, required: true },
  displayType: { type: String, enum: ['text', 'color', 'image'], default: 'text' }
});

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a product name'],
    trim: true,
    maxlength: [200, 'Product name cannot exceed 200 characters']
  },
  slug: {
    type: String,
    unique: true,
    index: true
  },
  description: {
    type: String,
    required: [true, 'Please provide a product description'],
    maxlength: [5000, 'Description cannot exceed 5000 characters']
  },
  shortDescription: {
    type: String,
    maxlength: [500, 'Short description cannot exceed 500 characters']
  },
  shop: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shop',
    required: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  subcategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  },
  basePrice: {
    type: Number,
    required: true,
    min: 0
  },
  compareAtPrice: {
    type: Number,
    min: 0
  },
  costPrice: {
    type: Number,
    min: 0
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'inactive', 'out_of_stock', 'discontinued'],
    default: 'draft'
  },
  sku: {
    type: String,
    unique: true,
    sparse: true
  },
  barcode: String,
  hsn: String,
  gstRate: {
    type: Number,
    default: 5,
    min: 0,
    max: 28
  },
  weight: {
    type: Number,
    default: 500
  },
  dimensions: {
    length: { type: Number, default: 6.5 },
    width: { type: Number, default: 1.2 },
    height: { type: Number, default: 0.1 },
    unit: { type: String, enum: ['cm', 'inch', 'm'], default: 'm' }
  },
  images: [imageSchema],
  videos: [videoSchema],
  variants: [variantSchema],
  attributes: [attributeSchema],
  inventory: {
    quantity: { type: Number, default: 0 },
    reserved: { type: Number, default: 0 },
    available: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 5 },
    trackInventory: { type: Boolean, default: true },
    allowBackorders: { type: Boolean, default: false }
  },
  rating: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 },
    breakdown: {
      5: { type: Number, default: 0 },
      4: { type: Number, default: 0 },
      3: { type: Number, default: 0 },
      2: { type: Number, default: 0 },
      1: { type: Number, default: 0 }
    }
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  tags: [String],
  seo: {
    title: String,
    description: String,
    keywords: [String]
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isTrending: {
    type: Boolean,
    default: false
  },
  isNewArrival: {
    type: Boolean,
    default: true
  },
  featuredUntil: Date,
  viewCount: {
    type: Number,
    default: 0
  },
  salesCount: {
    type: Number,
    default: 0
  },
  wishlistCount: {
    type: Number,
    default: 0
  },
  relatedProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ slug: 1 });
productSchema.index({ shop: 1 });
productSchema.index({ category: 1 });
productSchema.index({ status: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ isTrending: 1 });
productSchema.index({ 'rating.average': -1 });
productSchema.index({ basePrice: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ viewCount: -1 });
productSchema.index({ salesCount: -1 });

// Pre-save middleware
productSchema.pre('save', function(next) {
  // Generate slug
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true }) + '-' + Date.now().toString(36);
  }
  
  // Calculate available inventory
  if (this.variants && this.variants.length > 0) {
    this.inventory.quantity = this.variants.reduce((sum, v) => sum + (v.inventory?.quantity || 0), 0);
    this.inventory.reserved = this.variants.reduce((sum, v) => sum + (v.inventory?.reserved || 0), 0);
  }
  this.inventory.available = this.inventory.quantity - this.inventory.reserved;
  
  // Update status based on inventory
  if (this.inventory.available <= 0 && this.status === 'active') {
    this.status = 'out_of_stock';
  }
  
  next();
});

// Virtual for discount percentage
productSchema.virtual('discountPercentage').get(function() {
  if (this.compareAtPrice && this.compareAtPrice > this.basePrice) {
    return Math.round(((this.compareAtPrice - this.basePrice) / this.compareAtPrice) * 100);
  }
  return 0;
});

// Virtual for primary image
productSchema.virtual('primaryImage').get(function() {
  const primary = this.images.find(img => img.isPrimary);
  return primary ? primary.url : (this.images[0]?.url || '');
});

// Virtual for final price (considering variants)
productSchema.virtual('finalPrice').get(function() {
  const defaultVariant = this.variants?.find(v => v.isDefault);
  return defaultVariant ? defaultVariant.price : this.basePrice;
});

// Method to increment view count
productSchema.methods.incrementViews = async function() {
  this.viewCount += 1;
  await this.save();
};

// Method to update rating
productSchema.methods.updateRating = async function(newRating) {
  const currentTotal = this.rating.average * this.rating.count;
  this.rating.count += 1;
  this.rating.average = (currentTotal + newRating) / this.rating.count;
  this.rating.breakdown[newRating] += 1;
  await this.save();
};

// Static method to get featured products
productSchema.statics.getFeatured = function(limit = 10) {
  return this.find({ isFeatured: true, status: 'active' })
    .sort({ featuredUntil: -1 })
    .limit(limit)
    .populate('shop', 'name slug logo');
};

// Static method to get trending products
productSchema.statics.getTrending = function(limit = 10) {
  return this.find({ isTrending: true, status: 'active' })
    .sort({ salesCount: -1 })
    .limit(limit)
    .populate('shop', 'name slug logo');
};

// Static method to get new arrivals
productSchema.statics.getNewArrivals = function(limit = 10) {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  return this.find({ 
    createdAt: { $gte: thirtyDaysAgo }, 
    status: 'active' 
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('shop', 'name slug logo');
};

// Static method for search
productSchema.statics.search = function(query, filters = {}) {
  const searchQuery = {
    $text: { $search: query },
    status: 'active',
    ...filters
  };
  
  return this.find(searchQuery)
    .sort({ score: { $meta: 'textScore' } })
    .populate('shop', 'name slug logo');
};

module.exports = mongoose.model('Product', productSchema);
