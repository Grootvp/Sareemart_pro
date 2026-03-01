const { LiveStream, Shop } = require('../models');
const logger = require('../utils/logger');

// @desc    Get all streams
// @route   GET /api/livestreams
// @access  Public
exports.getStreams = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, shop } = req.query;

    const query = {};
    if (status) query.status = status;
    if (shop) query.shop = shop;

    const streams = await LiveStream.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('shop', 'name slug logo')
      .populate('host', 'name avatar');

    const total = await LiveStream.countDocuments(query);

    res.json({
      success: true,
      data: {
        streams,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get streams error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get live streams
// @route   GET /api/livestreams/live
// @access  Public
exports.getLiveStreams = async (req, res) => {
  try {
    const streams = await LiveStream.getLive();

    res.json({
      success: true,
      data: { streams }
    });
  } catch (error) {
    logger.error(`Get live streams error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get upcoming streams
// @route   GET /api/livestreams/upcoming
// @access  Public
exports.getUpcomingStreams = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const streams = await LiveStream.getUpcoming(parseInt(limit));

    res.json({
      success: true,
      data: { streams }
    });
  } catch (error) {
    logger.error(`Get upcoming streams error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single stream
// @route   GET /api/livestreams/:id
// @access  Public
exports.getStream = async (req, res) => {
  try {
    const stream = await LiveStream.findById(req.params.id)
      .populate('shop', 'name slug logo')
      .populate('host', 'name avatar')
      .populate('products.product', 'name images basePrice slug')
      .populate('chatMessages.user', 'name avatar');

    if (!stream) {
      return res.status(404).json({
        success: false,
        error: 'Stream not found'
      });
    }

    res.json({
      success: true,
      data: { stream }
    });
  } catch (error) {
    logger.error(`Get stream error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create stream
// @route   POST /api/livestreams
// @access  Private/Seller
exports.createStream = async (req, res) => {
  try {
    // If admin is creating, they can specify shop/host
    let shopId = req.body.shopId;
    let hostId = req.body.hostId || req.user.id;

    if (req.user.role === 'admin') {
      if (shopId) {
        const shop = await Shop.findById(shopId);
        if (!shop) return res.status(404).json({ error: 'Shop not found' });
      } else {
        // Admin acting as platform host? or must pick a shop?
        // For now, let's require shopId for admin or default to some system shop if we had one
        // But existing logic requires a shop.
        // If admin doesn't provide shopId, check if admin has a shop
        const adminShop = await Shop.findOne({ owner: req.user.id });
        if (adminShop) {
          shopId = adminShop._id;
        } else if (!req.body.shopId) {
          // If admin has no shop and didn't provide one, maybe allow system stream?
          // The model requires 'shop'.
          return res.status(400).json({ error: 'Admin must specify a shopId or have a shop to create a stream' });
        }
      }
    } else {
      // Seller logic
      const shop = await Shop.findOne({ owner: req.user.id });
      if (!shop) {
        return res.status(400).json({
          success: false,
          error: 'You need to create a shop first'
        });
      }
      shopId = shop._id;
      hostId = req.user.id;
    }

    const stream = await LiveStream.create({
      ...req.body,
      shop: shopId,
      host: hostId
    });

    res.status(201).json({
      success: true,
      message: 'Stream created successfully',
      data: { stream }
    });
  } catch (error) {
    logger.error(`Create stream error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update stream
// @route   PUT /api/livestreams/:id
// @access  Private/Seller
exports.updateStream = async (req, res) => {
  try {
    const stream = await LiveStream.findById(req.params.id);

    if (!stream) {
      return res.status(404).json({
        success: false,
        error: 'Stream not found'
      });
    }

    // Check ownership
    const shop = await Shop.findById(stream.shop);
    if (shop.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this stream'
      });
    }

    const updatedStream = await LiveStream.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Stream updated successfully',
      data: { stream: updatedStream }
    });
  } catch (error) {
    logger.error(`Update stream error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Delete stream
// @route   DELETE /api/livestreams/:id
// @access  Private/Seller
exports.deleteStream = async (req, res) => {
  try {
    const stream = await LiveStream.findById(req.params.id);

    if (!stream) {
      return res.status(404).json({
        success: false,
        error: 'Stream not found'
      });
    }

    // Check ownership
    const shop = await Shop.findById(stream.shop);
    if (shop.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this stream'
      });
    }

    await stream.deleteOne();

    res.json({
      success: true,
      message: 'Stream deleted successfully'
    });
  } catch (error) {
    logger.error(`Delete stream error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Start stream
// @route   POST /api/livestreams/:id/start
// @access  Private/Seller
exports.startStream = async (req, res) => {
  try {
    const stream = await LiveStream.findById(req.params.id);

    if (!stream) {
      return res.status(404).json({
        success: false,
        error: 'Stream not found'
      });
    }

    // Check ownership
    const shop = await Shop.findById(stream.shop);
    if (shop.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to start this stream'
      });
    }

    await stream.start();

    res.json({
      success: true,
      message: 'Stream started successfully',
      data: { stream }
    });
  } catch (error) {
    logger.error(`Start stream error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    End stream
// @route   POST /api/livestreams/:id/end
// @access  Private/Seller
exports.endStream = async (req, res) => {
  try {
    const stream = await LiveStream.findById(req.params.id);

    if (!stream) {
      return res.status(404).json({
        success: false,
        error: 'Stream not found'
      });
    }

    // Check ownership
    const shop = await Shop.findById(stream.shop);
    if (shop.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to end this stream'
      });
    }

    await stream.end();

    res.json({
      success: true,
      message: 'Stream ended successfully',
      data: { stream }
    });
  } catch (error) {
    logger.error(`End stream error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Add product to stream
// @route   POST /api/livestreams/:id/products
// @access  Private/Seller
exports.addProduct = async (req, res) => {
  try {
    const { productId, featured, discount } = req.body;

    const stream = await LiveStream.findById(req.params.id);

    if (!stream) {
      return res.status(404).json({
        success: false,
        error: 'Stream not found'
      });
    }

    // Check ownership
    const shop = await Shop.findById(stream.shop);
    if (shop.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized'
      });
    }

    await stream.addProduct(productId, featured, discount);

    res.json({
      success: true,
      message: 'Product added to stream'
    });
  } catch (error) {
    logger.error(`Add product to stream error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Remove product from stream
// @route   DELETE /api/livestreams/:id/products/:productId
// @access  Private/Seller
exports.removeProduct = async (req, res) => {
  try {
    const stream = await LiveStream.findById(req.params.id);

    if (!stream) {
      return res.status(404).json({
        success: false,
        error: 'Stream not found'
      });
    }

    // Check ownership
    const shop = await Shop.findById(stream.shop);
    if (shop.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized'
      });
    }

    stream.products = stream.products.filter(
      p => p.product.toString() !== req.params.productId
    );
    await stream.save();

    res.json({
      success: true,
      message: 'Product removed from stream'
    });
  } catch (error) {
    logger.error(`Remove product from stream error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
