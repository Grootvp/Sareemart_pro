const mongoose = require('mongoose');
const User = mongoose.model('User');
const Product = mongoose.model('Product');
const Shop = mongoose.model('Shop');
const Order = mongoose.model('Order');
const logger = require('../utils/logger');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role, status } = req.query;

    const query = {};
    if (role) query.role = role;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password -refreshTokens')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get users error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin
exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -refreshTokens')
      .populate('wishlist', 'name images basePrice slug')
      .populate('followedShops', 'name slug logo');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    logger.error(`Get user error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
exports.updateUser = async (req, res) => {
  try {
    const { name, email, phone, role, status, preferences } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, phone, role, status, preferences },
      { new: true, runValidators: true }
    ).select('-password -refreshTokens');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      data: { user }
    });
  } catch (error) {
    logger.error(`Update user error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    await user.deleteOne();

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    logger.error(`Delete user error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get user addresses
// @route   GET /api/users/addresses
// @access  Private
exports.getAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.json({
      success: true,
      data: { addresses: user.addresses }
    });
  } catch (error) {
    logger.error(`Get addresses error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Add address
// @route   POST /api/users/addresses
// @access  Private
exports.addAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    // If this is the first address or marked as default, unset other defaults
    if (req.body.isDefault || user.addresses.length === 0) {
      user.addresses.forEach(addr => addr.isDefault = false);
      req.body.isDefault = true;
    }

    user.addresses.push(req.body);
    await user.save();

    res.status(201).json({
      success: true,
      message: 'Address added successfully',
      data: { addresses: user.addresses }
    });
  } catch (error) {
    logger.error(`Add address error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update address
// @route   PUT /api/users/addresses/:id
// @access  Private
exports.updateAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const address = user.addresses.id(req.params.id);

    if (!address) {
      return res.status(404).json({
        success: false,
        error: 'Address not found'
      });
    }

    // If setting as default, unset others
    if (req.body.isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    }

    Object.assign(address, req.body);
    await user.save();

    res.json({
      success: true,
      message: 'Address updated successfully',
      data: { addresses: user.addresses }
    });
  } catch (error) {
    logger.error(`Update address error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Delete address
// @route   DELETE /api/users/addresses/:id
// @access  Private
exports.deleteAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const address = user.addresses.id(req.params.id);

    if (!address) {
      return res.status(404).json({
        success: false,
        error: 'Address not found'
      });
    }

    address.deleteOne();
    await user.save();

    res.json({
      success: true,
      message: 'Address deleted successfully',
      data: { addresses: user.addresses }
    });
  } catch (error) {
    logger.error(`Delete address error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get wishlist
// @route   GET /api/users/wishlist
// @access  Private
exports.getWishlist = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const user = await User.findById(req.user.id)
      .populate({
        path: 'wishlist',
        select: 'name images basePrice compareAtPrice slug rating shop status',
        populate: { path: 'shop', select: 'name slug' }
      });

    const start = (page - 1) * limit;
    const end = start + parseInt(limit);
    const paginatedWishlist = user.wishlist.slice(start, end);

    res.json({
      success: true,
      data: {
        wishlist: paginatedWishlist,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: user.wishlist.length,
          pages: Math.ceil(user.wishlist.length / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get wishlist error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Add to wishlist
// @route   POST /api/users/wishlist/:productId
// @access  Private
exports.addToWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const productId = req.params.productId;

    if (user.wishlist.includes(productId)) {
      return res.status(400).json({
        success: false,
        error: 'Product already in wishlist'
      });
    }

    user.wishlist.push(productId);
    await user.save();

    // Increment product wishlist count
    await Product.findByIdAndUpdate(productId, { $inc: { wishlistCount: 1 } });

    res.json({
      success: true,
      message: 'Added to wishlist'
    });
  } catch (error) {
    logger.error(`Add to wishlist error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Remove from wishlist
// @route   DELETE /api/users/wishlist/:productId
// @access  Private
exports.removeFromWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const productId = req.params.productId;

    user.wishlist = user.wishlist.filter(id => id.toString() !== productId);
    await user.save();

    // Decrement product wishlist count
    await Product.findByIdAndUpdate(productId, { $inc: { wishlistCount: -1 } });

    res.json({
      success: true,
      message: 'Removed from wishlist'
    });
  } catch (error) {
    logger.error(`Remove from wishlist error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Move wishlist item to cart (removes from wishlist)
// @route   POST /api/wishlist/move-to-cart/:productId
// @access  Private
exports.moveToCart = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const productId = req.params.productId;

    // Check product exists in wishlist
    if (!user.wishlist.some(id => id.toString() === productId)) {
      return res.status(404).json({
        success: false,
        error: 'Product not in wishlist'
      });
    }

    // Remove from wishlist
    user.wishlist = user.wishlist.filter(id => id.toString() !== productId);
    await user.save();

    // Decrement product wishlist count
    await Product.findByIdAndUpdate(productId, { $inc: { wishlistCount: -1 } });

    // Get the product details so frontend can add to cart
    const product = await Product.findById(productId)
      .populate('shop', 'name slug');

    res.json({
      success: true,
      message: 'Moved to cart',
      data: { product }
    });
  } catch (error) {
    logger.error(`Move to cart error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get followed shops
// @route   GET /api/users/followed-shops
// @access  Private
exports.getFollowedShops = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate({
        path: 'followedShops',
        select: 'name slug logo rating followerCount totalProducts'
      });

    res.json({
      success: true,
      data: { shops: user.followedShops }
    });
  } catch (error) {
    logger.error(`Get followed shops error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Follow shop
// @route   POST /api/users/follow/:shopId
// @access  Private
exports.followShop = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const shopId = req.params.shopId;

    if (user.followedShops.includes(shopId)) {
      return res.status(400).json({
        success: false,
        error: 'Already following this shop'
      });
    }

    user.followedShops.push(shopId);
    await user.save();

    // Increment shop follower count
    await Shop.findByIdAndUpdate(shopId, {
      $inc: { followerCount: 1 },
      $push: { followers: user._id }
    });

    res.json({
      success: true,
      message: 'Shop followed successfully'
    });
  } catch (error) {
    logger.error(`Follow shop error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Unfollow shop
// @route   DELETE /api/users/follow/:shopId
// @access  Private
exports.unfollowShop = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const shopId = req.params.shopId;

    user.followedShops = user.followedShops.filter(id => id.toString() !== shopId);
    await user.save();

    // Decrement shop follower count
    await Shop.findByIdAndUpdate(shopId, {
      $inc: { followerCount: -1 },
      $pull: { followers: user._id }
    });

    res.json({
      success: true,
      message: 'Shop unfollowed successfully'
    });
  } catch (error) {
    logger.error(`Unfollow shop error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get user dashboard stats
// @route   GET /api/users/dashboard
// @access  Private
exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get order stats
    const orderStats = await Order.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$total' },
          pendingOrders: {
            $sum: { $cond: [{ $in: ['$status', ['pending', 'confirmed', 'processing']] }, 1, 0] }
          },
          deliveredOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
          }
        }
      }
    ]);

    // Get recent orders
    const recentOrders = await Order.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('items.product', 'name images');

    // Get wishlist count
    const user = await User.findById(userId);

    res.json({
      success: true,
      data: {
        stats: orderStats[0] || {
          totalOrders: 0,
          totalSpent: 0,
          pendingOrders: 0,
          deliveredOrders: 0
        },
        recentOrders,
        wishlistCount: user.wishlist.length,
        followedShopsCount: user.followedShops.length
      }
    });
  } catch (error) {
    logger.error(`Get dashboard error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get followed shops
// @route   GET /api/users/followed-shops
// @access  Private
exports.getFollowedShops = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('followedShops', 'name slug logo description rating');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        shops: user.followedShops
      }
    });
  } catch (error) {
    logger.error(`Get followed shops error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
