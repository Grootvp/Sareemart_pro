const { Offer } = require('../models');
const logger = require('../utils/logger');

// @desc    Get all offers
// @route   GET /api/offers
// @access  Private/Admin
exports.getOffers = async (req, res) => {
  try {
    const { page = 1, limit = 20, isActive } = req.query;

    const query = {};
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const offers = await Offer.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Offer.countDocuments(query);

    res.json({
      success: true,
      data: {
        offers,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get offers error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get active offers
// @route   GET /api/offers/active
// @access  Public
exports.getActiveOffers = async (req, res) => {
  try {
    const offers = await Offer.getActive();

    res.json({
      success: true,
      data: { offers }
    });
  } catch (error) {
    logger.error(`Get active offers error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single offer
// @route   GET /api/offers/:id
// @access  Private/Admin
exports.getOffer = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);

    if (!offer) {
      return res.status(404).json({
        success: false,
        error: 'Offer not found'
      });
    }

    res.json({
      success: true,
      data: { offer }
    });
  } catch (error) {
    logger.error(`Get offer error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create offer
// @route   POST /api/offers
// @access  Private/Admin
exports.createOffer = async (req, res) => {
  try {
    const offer = await Offer.create({
      ...req.body,
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Offer created successfully',
      data: { offer }
    });
  } catch (error) {
    logger.error(`Create offer error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update offer
// @route   PUT /api/offers/:id
// @access  Private/Admin
exports.updateOffer = async (req, res) => {
  try {
    const offer = await Offer.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!offer) {
      return res.status(404).json({
        success: false,
        error: 'Offer not found'
      });
    }

    res.json({
      success: true,
      message: 'Offer updated successfully',
      data: { offer }
    });
  } catch (error) {
    logger.error(`Update offer error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Delete offer
// @route   DELETE /api/offers/:id
// @access  Private/Admin
exports.deleteOffer = async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id);

    if (!offer) {
      return res.status(404).json({
        success: false,
        error: 'Offer not found'
      });
    }

    await offer.deleteOne();

    res.json({
      success: true,
      message: 'Offer deleted successfully'
    });
  } catch (error) {
    logger.error(`Delete offer error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Validate offer code
// @route   POST /api/offers/validate
// @access  Public
exports.validateOffer = async (req, res) => {
  try {
    const { code, orderAmount, items } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        error: 'Offer code is required'
      });
    }

    const result = await Offer.validateCode(
      code,
      req.user?.id,
      orderAmount || 0,
      items || []
    );

    if (result.valid) {
      const discount = await result.offer.apply(req.user?.id, orderAmount);
      res.json({
        success: true,
        data: {
          valid: true,
          offer: result.offer,
          discount
        }
      });
    } else {
      res.json({
        success: true,
        data: {
          valid: false,
          message: result.message
        }
      });
    }
  } catch (error) {
    logger.error(`Validate offer error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
