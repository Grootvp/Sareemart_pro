const { body, param, query, validationResult } = require('express-validator');

// Handle validation errors
exports.handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg,
      errors: errors.array()
    });
  }
  next();
};

// Auth validations
exports.registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email'),
  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^\+?[\d\s-]{10,}$/).withMessage('Please provide a valid phone number'),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['customer', 'seller']).withMessage('Invalid role')
];

exports.loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email'),
  body('password')
    .notEmpty().withMessage('Password is required')
];

// Product validations
exports.createProductValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Product name is required')
    .isLength({ max: 200 }).withMessage('Name cannot exceed 200 characters'),
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required'),
  body('category')
    .notEmpty().withMessage('Category is required')
    .isMongoId().withMessage('Invalid category ID'),
  body('basePrice')
    .notEmpty().withMessage('Base price is required')
    .isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('gstRate')
    .optional()
    .isFloat({ min: 0, max: 28 }).withMessage('GST rate must be between 0 and 28')
];

// Shop validations
exports.createShopValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Shop name is required')
    .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters'),
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required'),
  body('address')
    .isObject().withMessage('Address is required'),
  body('address.addressLine1')
    .notEmpty().withMessage('Address line 1 is required'),
  body('address.city')
    .notEmpty().withMessage('City is required'),
  body('address.state')
    .notEmpty().withMessage('State is required'),
  body('address.pincode')
    .notEmpty().withMessage('Pincode is required'),
  body('contactInfo')
    .isObject().withMessage('Contact info is required'),
  body('contactInfo.email')
    .notEmpty().withMessage('Contact email is required')
    .isEmail().withMessage('Please provide a valid email'),
  body('contactInfo.phone')
    .notEmpty().withMessage('Contact phone is required')
];

// Order validations
exports.createOrderValidation = [
  body('items')
    .isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.product')
    .notEmpty().withMessage('Product ID is required')
    .isMongoId().withMessage('Invalid product ID'),
  body('items.*.quantity')
    .notEmpty().withMessage('Quantity is required')
    .isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('shippingAddress')
    .isObject().withMessage('Shipping address is required'),
  body('paymentMethod')
    .notEmpty().withMessage('Payment method is required')
    .isIn(['cod', 'upi', 'credit_card', 'debit_card', 'net_banking', 'wallet'])
    .withMessage('Invalid payment method')
];

// Review validations
exports.createReviewValidation = [
  body('product')
    .notEmpty().withMessage('Product ID is required')
    .isMongoId().withMessage('Invalid product ID'),
  body('rating')
    .notEmpty().withMessage('Rating is required')
    .isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment')
    .trim()
    .notEmpty().withMessage('Comment is required')
    .isLength({ max: 2000 }).withMessage('Comment cannot exceed 2000 characters')
];

// Offer validations
exports.createOfferValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Offer name is required'),
  body('code')
    .trim()
    .notEmpty().withMessage('Offer code is required')
    .isUppercase().withMessage('Code must be uppercase'),
  body('type')
    .notEmpty().withMessage('Offer type is required')
    .isIn(['percentage', 'fixed_amount', 'free_shipping', 'buy_x_get_y'])
    .withMessage('Invalid offer type'),
  body('value')
    .notEmpty().withMessage('Offer value is required')
    .isFloat({ min: 0 }).withMessage('Value must be positive'),
  body('startDate')
    .notEmpty().withMessage('Start date is required')
    .isISO8601().withMessage('Invalid date format'),
  body('endDate')
    .notEmpty().withMessage('End date is required')
    .isISO8601().withMessage('Invalid date format')
];

// Pagination validation
exports.paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('sort')
    .optional()
    .isString().withMessage('Sort must be a string'),
  query('search')
    .optional()
    .isString().withMessage('Search must be a string')
];

// ID param validation
exports.idParamValidation = [
  param('id')
    .notEmpty().withMessage('ID is required')
    .isMongoId().withMessage('Invalid ID format')
];

// Slug param validation
exports.slugParamValidation = [
  param('slug')
    .notEmpty().withMessage('Slug is required')
    .isString().withMessage('Invalid slug format')
];
