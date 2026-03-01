const mongoose = require('mongoose');
const slugify = require('slugify');

const attributeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['text', 'select', 'color', 'number', 'boolean'], default: 'text' },
  options: [String],
  required: { type: Boolean, default: false },
  filterable: { type: Boolean, default: true },
  displayOrder: { type: Number, default: 0 }
});

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a category name'],
    trim: true,
    unique: true
  },
  slug: {
    type: String,
    unique: true,
    index: true
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  image: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: ''
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  ancestors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  }],
  order: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  productCount: {
    type: Number,
    default: 0
  },
  attributes: [attributeSchema],
  seo: {
    title: String,
    description: String,
    keywords: [String]
  },
  meta: {
    views: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
categorySchema.index({ name: 'text', description: 'text' });
categorySchema.index({ slug: 1 });
categorySchema.index({ parent: 1 });
categorySchema.index({ isActive: 1 });
categorySchema.index({ order: 1 });

// Pre-save middleware
categorySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

// Virtual for subcategories
categorySchema.virtual('subcategories', {
  ref: 'Category',
  localField: '_id',
  foreignField: 'parent'
});

// Virtual for full path
categorySchema.virtual('fullPath').get(function () {
  const ancestorNames = Array.isArray(this.ancestors) ? this.ancestors.map(a => a?.name || 'Unknown') : [];
  return ancestorNames.concat(this.name).join(' > ');
});

// Static method to get category tree
categorySchema.statics.getTree = async function () {
  const categories = await this.find({ isActive: true })
    .sort({ order: 1, name: 1 })
    .lean();

  const buildTree = (parentId = null) => {
    return categories
      .filter(cat => String(cat.parent) === String(parentId))
      .map(cat => ({
        ...cat,
        children: buildTree(cat._id)
      }));
  };

  return buildTree();
};

// Static method to get featured categories
categorySchema.statics.getFeatured = function (limit = 6) {
  return this.find({ isFeatured: true, isActive: true })
    .sort({ order: 1 })
    .limit(limit);
};

module.exports = mongoose.model('Category', categorySchema);
