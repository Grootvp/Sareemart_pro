const mongoose = require('mongoose');
const User = mongoose.model('User');
const Shop = mongoose.model('Shop');
const Product = mongoose.model('Product');
const Order = mongoose.model('Order');
const Wallet = mongoose.model('Wallet');
const logger = require('../utils/logger');

// @desc    Get dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
  try {
    console.log('--- DEBUG START ---');
    console.log('User:', typeof User, !!User);
    console.log('Shop:', typeof Shop, !!Shop);
    console.log('Product:', typeof Product, !!Product);
    console.log('Order:', typeof Order, !!Order);
    console.log('Wallet:', typeof Wallet, !!Wallet);
    console.log('--- DEBUG END ---');

    // Get counts
    const totalUsers = await User.countDocuments();
    const totalShops = await Shop.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();

    // Get revenue
    const revenueStats = await Order.aggregate([
      { $match: { status: 'delivered' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
          avgOrderValue: { $avg: '$total' }
        }
      }
    ]);

    // Get recent orders
    // Get recent orders
    const recentOrders = await Order.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .populate({ path: 'user', select: 'name' })
      .populate({ path: 'items.product', select: 'name images' });

    // Get pending verifications
    const pendingShops = await Shop.countDocuments({ verificationStatus: 'pending' });
    const pendingProducts = await Product.countDocuments({ status: 'draft' });

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalShops,
          totalProducts,
          totalOrders,
          totalRevenue: revenueStats[0]?.totalRevenue || 0,
          avgOrderValue: revenueStats[0]?.avgOrderValue || 0,
          pendingShops,
          pendingProducts
        },
        recentOrders
      }
    });
  } catch (error) {
    logger.error(`Get dashboard stats error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get sales chart data
// @route   GET /api/admin/sales-chart
// @access  Private/Admin
exports.getSalesChart = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const salesData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: { $in: ['delivered', 'shipped', 'processing'] }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: { salesData }
    });
  } catch (error) {
    logger.error(`Get sales chart error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get orders chart data
// @route   GET /api/admin/orders-chart
// @access  Private/Admin
exports.getOrdersChart = async (req, res) => {
  try {
    const orderStats = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: { orderStats }
    });
  } catch (error) {
    logger.error(`Get orders chart error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res) => {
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
    logger.error(`Get all users error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create new user
// @route   POST /api/admin/users
// @access  Private/Admin
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, phone, role, status } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        error: 'User already exists'
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: role || 'customer',
      status: status || 'active',
      isEmailVerified: true // Admin created users are auto-verified
    });

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status
        }
      }
    });

  } catch (error) {
    logger.error(`Create user error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create new shop
// @route   POST /api/admin/shops
// @access  Private/Admin
exports.createShop = async (req, res) => {
  try {
    const {
      name,
      ownerName,
      email,
      phone,
      description,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      country,
      gstNumber,
      registrationNumber,
      commissionPercentage,
      category,
      status,
      isFeatured,
      isVerified,
      image, // Logo
      banner
    } = req.body;

    // Check if user exists for owner, if not create one
    let owner = await User.findOne({ email });

    // If owner doesn't exist, we need to create one as a seller
    // For simplicity in this admin flow, we'll assume the email must already exist or we auto-create a temp user
    // But the requirement says "Owner Name", "Owner Email". 
    // Let's first check if shop name exists
    const shopExists = await Shop.findOne({ name });
    if (shopExists) {
      return res.status(400).json({ success: false, error: 'Shop name already exists' });
    }

    if (!owner) {
      // Optional: Create a user for the shop owner if they don't exist
      // For now, let's require the user to be created first or just fail
      // Per requirements: "Owner Name", "Owner Email" -> imply we might need to create user?
      // Let's create a user with default password if not exists
      const tempPassword = 'password123'; // In real app, send email invite
      owner = await User.create({
        name: ownerName,
        email,
        password: tempPassword,
        phone,
        role: 'seller',
        status: 'active',
        isEmailVerified: true
      });
    } else {
      // Ensure user is seller
      if (owner.role !== 'seller' && owner.role !== 'admin') {
        owner.role = 'seller';
        await owner.save();
      }
    }

    const shop = await Shop.create({
      name,
      slug: name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''),
      owner: owner._id,
      description,
      logo: image || 'https://via.placeholder.com/150',
      banner: banner || 'https://via.placeholder.com/800x200',
      address: {
        street: addressLine1 + (addressLine2 ? ', ' + addressLine2 : ''),
        city,
        state,
        zipCode: pincode, // Mapping pincode to zipCode
        country
      },
      gstNumber,
      registrationNumber,
      commissionRate: commissionPercentage,
      status: status === 'active' ? 'active' : 'inactive', // Map boolean/string to enum
      verificationStatus: isVerified ? 'verified' : 'pending',
      isFeatured: isFeatured || false,
      rating: 0,
      followers: 0,
      totalSales: 0,
      totalProducts: 0
    });

    res.status(201).json({
      success: true,
      data: { shop }
    });

  } catch (error) {
    logger.error(`Create shop error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update user status
// @route   PUT /api/admin/users/:id/status
// @access  Private/Admin
exports.updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).select('-password -refreshTokens');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User status updated',
      data: { user }
    });
  } catch (error) {
    logger.error(`Update user status error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get pending shops
// @route   GET /api/admin/shops/pending
// @access  Private/Admin
exports.getPendingShops = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const shops = await Shop.find({ verificationStatus: 'pending' })
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Shop.countDocuments({ verificationStatus: 'pending' });

    res.json({
      success: true,
      data: {
        shops,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get pending shops error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Verify shop
// @route   PUT /api/admin/shops/:id/verify
// @access  Private/Admin
exports.verifyShop = async (req, res) => {
  try {
    const { status, notes } = req.body;

    const shop = await Shop.findByIdAndUpdate(
      req.params.id,
      {
        verificationStatus: status,
        status: status === 'verified' ? 'active' : 'pending',
        notes
      },
      { new: true }
    );

    if (!shop) {
      return res.status(404).json({
        success: false,
        error: 'Shop not found'
      });
    }

    res.json({
      success: true,
      message: `Shop ${status} successfully`,
      data: { shop }
    });
  } catch (error) {
    logger.error(`Verify shop error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get pending products
// @route   GET /api/admin/products/pending
// @access  Private/Admin
exports.getPendingProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const products = await Product.find({ status: 'draft' })
      .populate('shop', 'name slug')
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Product.countDocuments({ status: 'draft' });

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get pending products error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Approve product
// @route   PUT /api/admin/products/:id/approve
// @access  Private/Admin
exports.approveProduct = async (req, res) => {
  try {
    const { status } = req.body;

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    res.json({
      success: true,
      message: 'Product approved',
      data: { product }
    });
  } catch (error) {
    logger.error(`Approve product error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get recent orders
// @route   GET /api/admin/orders/recent
// @access  Private/Admin

exports.getRecentOrders = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .populate('user', 'name')
      .populate({ path: 'items.product', select: 'name images' });

    res.json({
      success: true,
      data: { orders }
    });
  } catch (error) {
    logger.error(`Get recent orders error: ${error.message}`);
    console.error('Get recent orders unexpected error:', error); // Log to terminal
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};


// @desc    Process refund
// @route   PUT /api/admin/orders/:id/refund
// @access  Private/Admin
exports.processRefund = async (req, res) => {
  try {
    const { amount, reason } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    order.refunds.push({
      amount,
      reason,
      status: 'processed',
      processedAt: new Date(),
      processedBy: req.user.id
    });

    order.paymentStatus = amount >= order.total ? 'refunded' : 'partially_refunded';
    await order.save();

    // Credit customer wallet
    const wallet = await Wallet.getOrCreate(order.user, 'customer');
    await wallet.credit(amount, 'Order refund', 'refund', order);

    res.json({
      success: true,
      message: 'Refund processed',
      data: { order }
    });
  } catch (error) {
    logger.error(`Process refund error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get sales report
// @route   GET /api/admin/reports/sales
// @access  Private/Admin
exports.getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const matchStage = {};
    if (startDate && endDate) {
      matchStage.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const report = await Order.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          avgOrderValue: { $avg: '$total' },
          totalDiscount: { $sum: '$discount' },
          totalTax: { $sum: '$tax' },
          totalShipping: { $sum: '$shipping' }
        }
      }
    ]);

    res.json({
      success: true,
      data: { report: report[0] || {} }
    });
  } catch (error) {
    logger.error(`Get sales report error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get products report
// @route   GET /api/admin/reports/products
// @access  Private/Admin
exports.getProductsReport = async (req, res) => {
  try {
    const topProducts = await Product.find()
      .sort({ salesCount: -1 })
      .limit(10)
      .select('name salesCount viewCount rating')
      .populate('shop', 'name');

    const lowStockProducts = await Product.find({
      'inventory.available': { $lt: 5 },
      status: 'active'
    })
      .select('name inventory')
      .populate('shop', 'name');

    res.json({
      success: true,
      data: {
        topProducts,
        lowStockProducts
      }
    });
  } catch (error) {
    logger.error(`Get products report error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get shops report
// @route   GET /api/admin/reports/shops
// @access  Private/Admin
exports.getShopsReport = async (req, res) => {
  try {
    const topShops = await Shop.find()
      .sort({ totalSales: -1 })
      .limit(10)
      .select('name totalSales totalRevenue rating followerCount');

    const pendingShops = await Shop.countDocuments({ verificationStatus: 'pending' });
    const activeShops = await Shop.countDocuments({ status: 'active' });
    const suspendedShops = await Shop.countDocuments({ status: 'suspended' });

    res.json({
      success: true,
      data: {
        topShops,
        stats: {
          pending: pendingShops,
          active: activeShops,
          suspended: suspendedShops
        }
      }
    });
  } catch (error) {
    logger.error(`Get shops report error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get settings
// @route   GET /api/admin/settings
// @access  Private/Admin
exports.getSettings = async (req, res) => {
  try {
    // Return app settings
    const settings = {
      commissionRate: 10,
      freeShippingThreshold: 999,
      defaultShippingCost: 99,
      maxProductImages: 10,
      maxVariants: 20,
      payoutSchedule: 'weekly'
    };

    res.json({
      success: true,
      data: { settings }
    });
  } catch (error) {
    logger.error(`Get settings error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update settings
// @route   PUT /api/admin/settings
// @access  Private/Admin
exports.updateSettings = async (req, res) => {
  try {
    // Update settings logic here
    // For now, just return the updated settings

    res.json({
      success: true,
      message: 'Settings updated',
      data: { settings: req.body }
    });
  } catch (error) {
    logger.error(`Update settings error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
// @desc    Get category stats
// @route   GET /api/admin/analytics/categories
// @access  Private/Admin
exports.getCategoryStats = async (req, res) => {
  try {
    const categoryStats = await Order.aggregate([
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $lookup: {
          from: 'categories',
          localField: 'product.category',
          foreignField: '_id',
          as: 'category'
        }
      },
      { $unwind: '$category' },
      {
        $group: {
          _id: '$category.name',
          value: { $sum: '$items.total' }, // Revenue
          count: { $sum: '$items.quantity' } // Units sold
        }
      },
      { $sort: { value: -1 } }
    ]);

    res.json({
      success: true,
      data: { categoryStats }
    });
  } catch (error) {
    logger.error(`Get category stats error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get vendor performance
// @route   GET /api/admin/analytics/vendors
// @access  Private/Admin
exports.getVendorPerformance = async (req, res) => {
  try {
    const vendorStats = await Order.aggregate([
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'shops',
          localField: 'items.shop',
          foreignField: '_id',
          as: 'shop'
        }
      },
      { $unwind: '$shop' },
      {
        $group: {
          _id: '$shop.name',
          revenue: { $sum: '$items.total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { revenue: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: { vendorStats }
    });
  } catch (error) {
    logger.error(`Get vendor performance error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get payment method stats
// @route   GET /api/admin/analytics/payment-methods
// @access  Private/Admin
exports.getPaymentMethodStats = async (req, res) => {
  try {
    const paymentStats = await Order.aggregate([
      { $unwind: '$payments' },
      {
        $group: {
          _id: '$payments.method',
          count: { $sum: 1 },
          amount: { $sum: '$payments.amount' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: { paymentStats }
    });
  } catch (error) {
    logger.error(`Get payment method stats error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

 
 / /   @ d e s c         G e t   a l l   p r o d u c t s   ( A d m i n )  
 / /   @ r o u t e       G E T   / a p i / a d m i n / p r o d u c t s  
 / /   @ a c c e s s     P r i v a t e / A d m i n  
 e x p o r t s . g e t A l l P r o d u c t s   =   a s y n c   ( r e q ,   r e s )   = >   {  
         t r y   {  
                 c o n s t   {   p a g e   =   1 ,   l i m i t   =   2 0 ,   s e a r c h ,   s t a t u s ,   c a t e g o r y ,   s h o p   }   =   r e q . q u e r y ;  
  
                 c o n s t   q u e r y   =   { } ;  
                 i f   ( s t a t u s )   q u e r y . s t a t u s   =   s t a t u s ;  
                 i f   ( c a t e g o r y )   q u e r y . c a t e g o r y   =   c a t e g o r y ;  
                 i f   ( s h o p )   q u e r y . s h o p   =   s h o p ;  
                 i f   ( s e a r c h )   {  
                         q u e r y . $ o r   =   [  
                                 {   n a m e :   {   $ r e g e x :   s e a r c h ,   $ o p t i o n s :   ' i '   }   } ,  
                                 {   s k u :   {   $ r e g e x :   s e a r c h ,   $ o p t i o n s :   ' i '   }   }  
                         ] ;  
                 }  
  
                 c o n s t   p r o d u c t s   =   a w a i t   P r o d u c t . f i n d ( q u e r y )  
                         . p o p u l a t e ( ' s h o p ' ,   ' n a m e   s l u g ' )  
                         . p o p u l a t e ( ' c a t e g o r y ' ,   ' n a m e ' )  
                         . s o r t ( {   c r e a t e d A t :   - 1   } )  
                         . s k i p ( ( p a g e   -   1 )   *   l i m i t )  
                         . l i m i t ( p a r s e I n t ( l i m i t ) ) ;  
  
                 c o n s t   t o t a l   =   a w a i t   P r o d u c t . c o u n t D o c u m e n t s ( q u e r y ) ;  
  
                 r e s . j s o n ( {  
                         s u c c e s s :   t r u e ,  
                         d a t a :   {  
                                 p r o d u c t s ,  
                                 p a g i n a t i o n :   {  
                                         p a g e :   p a r s e I n t ( p a g e ) ,  
                                         l i m i t :   p a r s e I n t ( l i m i t ) ,  
                                         t o t a l ,  
                                         p a g e s :   M a t h . c e i l ( t o t a l   /   l i m i t )  
                                 }  
                         }  
                 } ) ;  
         }   c a t c h   ( e r r o r )   {  
                 l o g g e r . e r r o r ( ` G e t   a l l   p r o d u c t s   e r r o r :   $ { e r r o r . m e s s a g e } ` ) ;  
                 r e s . s t a t u s ( 5 0 0 ) . j s o n ( {  
                         s u c c e s s :   f a l s e ,  
                         e r r o r :   e r r o r . m e s s a g e  
                 } ) ;  
         }  
 } ;  
  
 / /   @ d e s c         G e t   s i n g l e   p r o d u c t   ( A d m i n )  
 / /   @ r o u t e       G E T   / a p i / a d m i n / p r o d u c t s / : i d  
 / /   @ a c c e s s     P r i v a t e / A d m i n  
 e x p o r t s . g e t P r o d u c t   =   a s y n c   ( r e q ,   r e s )   = >   {  
         t r y   {  
                 c o n s t   p r o d u c t   =   a w a i t   P r o d u c t . f i n d B y I d ( r e q . p a r a m s . i d )  
                         . p o p u l a t e ( ' s h o p ' ,   ' n a m e   s l u g   o w n e r   e m a i l   p h o n e ' )  
                         . p o p u l a t e ( ' c a t e g o r y ' ,   ' n a m e ' )  
                         . p o p u l a t e ( ' r e v i e w s ' ) ;  
  
                 i f   ( ! p r o d u c t )   {  
                         r e t u r n   r e s . s t a t u s ( 4 0 4 ) . j s o n ( {   s u c c e s s :   f a l s e ,   e r r o r :   ' P r o d u c t   n o t   f o u n d '   } ) ;  
                 }  
  
                 / /   G e t   p r o d u c t   s t a t s  
                 c o n s t   o r d e r C o u n t   =   a w a i t   O r d e r . c o u n t D o c u m e n t s ( {   ' i t e m s . p r o d u c t ' :   p r o d u c t . _ i d   } ) ;  
                 c o n s t   r e v e n u e   =   a w a i t   O r d e r . a g g r e g a t e ( [  
                         {   $ u n w i n d :   ' $ i t e m s '   } ,  
                         {   $ m a t c h :   {   ' i t e m s . p r o d u c t ' :   p r o d u c t . _ i d ,   s t a t u s :   {   $ i n :   [ ' d e l i v e r e d ' ,   ' s h i p p e d ' ]   }   }   } ,  
                         {   $ g r o u p :   {   _ i d :   n u l l ,   t o t a l :   {   $ s u m :   ' $ i t e m s . t o t a l '   }   }   }  
                 ] ) ;  
  
                 r e s . j s o n ( {  
                         s u c c e s s :   t r u e ,  
                         d a t a :   {  
                                 p r o d u c t ,  
                                 s t a t s :   {  
                                         o r d e r s :   o r d e r C o u n t ,  
                                         r e v e n u e :   r e v e n u e [ 0 ] ? . t o t a l   | |   0  
                                 }  
                         }  
                 } ) ;  
         }   c a t c h   ( e r r o r )   {  
                 l o g g e r . e r r o r ( ` G e t   p r o d u c t   e r r o r :   $ { e r r o r . m e s s a g e } ` ) ;  
                 r e s . s t a t u s ( 5 0 0 ) . j s o n ( {  
                         s u c c e s s :   f a l s e ,  
                         e r r o r :   e r r o r . m e s s a g e  
                 } ) ;  
         }  
 } ;  
  
 / /   @ d e s c         U p d a t e   p r o d u c t   ( A d m i n )  
 / /   @ r o u t e       P U T   / a p i / a d m i n / p r o d u c t s / : i d  
 / /   @ a c c e s s     P r i v a t e / A d m i n  
 e x p o r t s . u p d a t e P r o d u c t   =   a s y n c   ( r e q ,   r e s )   = >   {  
         t r y   {  
                 c o n s t   p r o d u c t   =   a w a i t   P r o d u c t . f i n d B y I d A n d U p d a t e ( r e q . p a r a m s . i d ,   r e q . b o d y ,   {  
                         n e w :   t r u e ,  
                         r u n V a l i d a t o r s :   t r u e  
                 } ) ;  
  
                 i f   ( ! p r o d u c t )   {  
                         r e t u r n   r e s . s t a t u s ( 4 0 4 ) . j s o n ( {   s u c c e s s :   f a l s e ,   e r r o r :   ' P r o d u c t   n o t   f o u n d '   } ) ;  
                 }  
  
                 r e s . j s o n ( {  
                         s u c c e s s :   t r u e ,  
                         d a t a :   {   p r o d u c t   }  
                 } ) ;  
         }   c a t c h   ( e r r o r )   {  
                 l o g g e r . e r r o r ( ` U p d a t e   p r o d u c t   e r r o r :   $ { e r r o r . m e s s a g e } ` ) ;  
                 r e s . s t a t u s ( 5 0 0 ) . j s o n ( {  
                         s u c c e s s :   f a l s e ,  
                         e r r o r :   e r r o r . m e s s a g e  
                 } ) ;  
         }  
 } ;  
  
 / /   @ d e s c         D e l e t e   p r o d u c t   ( A d m i n )  
 / /   @ r o u t e       D E L E T E   / a p i / a d m i n / p r o d u c t s / : i d  
 / /   @ a c c e s s     P r i v a t e / A d m i n  
 e x p o r t s . d e l e t e P r o d u c t   =   a s y n c   ( r e q ,   r e s )   = >   {  
         t r y   {  
                 c o n s t   p r o d u c t   =   a w a i t   P r o d u c t . f i n d B y I d ( r e q . p a r a m s . i d ) ;  
  
                 i f   ( ! p r o d u c t )   {  
                         r e t u r n   r e s . s t a t u s ( 4 0 4 ) . j s o n ( {   s u c c e s s :   f a l s e ,   e r r o r :   ' P r o d u c t   n o t   f o u n d '   } ) ;  
                 }  
  
                 a w a i t   p r o d u c t . d e l e t e O n e ( ) ;  
  
                 r e s . j s o n ( {  
                         s u c c e s s :   t r u e ,  
                         d a t a :   { }  
                 } ) ;  
         }   c a t c h   ( e r r o r )   {  
                 l o g g e r . e r r o r ( ` D e l e t e   p r o d u c t   e r r o r :   $ { e r r o r . m e s s a g e } ` ) ;  
                 r e s . s t a t u s ( 5 0 0 ) . j s o n ( {  
                         s u c c e s s :   f a l s e ,  
                         e r r o r :   e r r o r . m e s s a g e  
                 } ) ;  
         }  
 } ;  
  
 / /   @ d e s c         G e t   a l l   o r d e r s   ( A d m i n )  
 / /   @ r o u t e       G E T   / a p i / a d m i n / o r d e r s  
 / /   @ a c c e s s     P r i v a t e / A d m i n  
 e x p o r t s . g e t A l l O r d e r s   =   a s y n c   ( r e q ,   r e s )   = >   {  
         t r y   {  
                 c o n s t   {   p a g e   =   1 ,   l i m i t   =   2 0 ,   s e a r c h ,   s t a t u s ,   p a y m e n t S t a t u s   }   =   r e q . q u e r y ;  
  
                 c o n s t   q u e r y   =   { } ;  
                 i f   ( s t a t u s )   q u e r y . s t a t u s   =   s t a t u s ;  
                 i f   ( p a y m e n t S t a t u s )   q u e r y . p a y m e n t S t a t u s   =   p a y m e n t S t a t u s ;  
  
                 i f   ( s e a r c h )   {  
                         / /   S e a r c h   b y   O r d e r   I D   o r   U s e r   N a m e  
                         c o n s t   u s e r s   =   a w a i t   U s e r . f i n d ( {   n a m e :   {   $ r e g e x :   s e a r c h ,   $ o p t i o n s :   ' i '   }   } ) . s e l e c t ( ' _ i d ' ) ;  
                         c o n s t   u s e r I d s   =   u s e r s . m a p ( u   = >   u . _ i d ) ;  
  
                         l e t   o r d e r I d M a t c h   =   n u l l ;  
                         t r y   {  
                                 i f   ( s e a r c h . m a t c h ( / ^ [ 0 - 9 a - f A - F ] { 2 4 } $ / ) )   {  
                                         o r d e r I d M a t c h   =   s e a r c h ;  
                                 }  
                         }   c a t c h   ( e )   {   }  
  
                         q u e r y . $ o r   =   [ ] ;  
                         i f   ( o r d e r I d M a t c h )   q u e r y . $ o r . p u s h ( {   _ i d :   o r d e r I d M a t c h   } ) ;  
                         i f   ( u s e r I d s . l e n g t h   >   0 )   q u e r y . $ o r . p u s h ( {   u s e r :   {   $ i n :   u s e r I d s   }   } ) ;  
  
                         i f   ( q u e r y . $ o r . l e n g t h   = = =   0 )   d e l e t e   q u e r y . $ o r ;  
                 }  
  
                 c o n s t   o r d e r s   =   a w a i t   O r d e r . f i n d ( q u e r y )  
                         . p o p u l a t e ( ' u s e r ' ,   ' n a m e   e m a i l ' )  
                         . p o p u l a t e ( ' i t e m s . p r o d u c t ' ,   ' n a m e   i m a g e s ' )  
                         . s o r t ( {   c r e a t e d A t :   - 1   } )  
                         . s k i p ( ( p a g e   -   1 )   *   l i m i t )  
                         . l i m i t ( p a r s e I n t ( l i m i t ) ) ;  
  
                 c o n s t   t o t a l   =   a w a i t   O r d e r . c o u n t D o c u m e n t s ( q u e r y ) ;  
  
                 r e s . j s o n ( {  
                         s u c c e s s :   t r u e ,  
                         d a t a :   {  
                                 o r d e r s ,  
                                 p a g i n a t i o n :   {  
                                         p a g e :   p a r s e I n t ( p a g e ) ,  
                                         l i m i t :   p a r s e I n t ( l i m i t ) ,  
                                         t o t a l ,  
                                         p a g e s :   M a t h . c e i l ( t o t a l   /   l i m i t )  
                                 }  
                         }  
                 } ) ;  
         }   c a t c h   ( e r r o r )   {  
                 l o g g e r . e r r o r ( ` G e t   a l l   o r d e r s   e r r o r :   $ { e r r o r . m e s s a g e } ` ) ;  
                 r e s . s t a t u s ( 5 0 0 ) . j s o n ( {  
                         s u c c e s s :   f a l s e ,  
                         e r r o r :   e r r o r . m e s s a g e  
                 } ) ;  
         }  
 } ;  
  
 / /   @ d e s c         G e t   s i n g l e   o r d e r   ( A d m i n )  
 / /   @ r o u t e       G E T   / a p i / a d m i n / o r d e r s / : i d  
 / /   @ a c c e s s     P r i v a t e / A d m i n  
 e x p o r t s . g e t O r d e r   =   a s y n c   ( r e q ,   r e s )   = >   {  
         c o n s t   {   i d   }   =   r e q . p a r a m s ;  
         t r y   {  
                 c o n s t   o r d e r   =   a w a i t   O r d e r . f i n d B y I d ( i d )  
                         . p o p u l a t e ( ' u s e r ' ,   ' n a m e   e m a i l   p h o n e ' )  
                         . p o p u l a t e ( ' i t e m s . p r o d u c t ' ,   ' n a m e   i m a g e s   p r i c e   s h o p ' )  
                         . p o p u l a t e ( {  
                                 p a t h :   ' i t e m s . p r o d u c t ' ,  
                                 p o p u l a t e :   {   p a t h :   ' s h o p ' ,   s e l e c t :   ' n a m e '   }  
                         } ) ;  
  
                 i f   ( ! o r d e r )   {  
                         r e t u r n   r e s . s t a t u s ( 4 0 4 ) . j s o n ( {   s u c c e s s :   f a l s e ,   e r r o r :   ' O r d e r   n o t   f o u n d '   } ) ;  
                 }  
  
                 r e s . j s o n ( {  
                         s u c c e s s :   t r u e ,  
                         d a t a :   {   o r d e r   }  
                 } ) ;  
         }   c a t c h   ( e r r o r )   {  
                 l o g g e r . e r r o r ( ` G e t   o r d e r   e r r o r :   $ { e r r o r . m e s s a g e } ` ) ;  
                 r e s . s t a t u s ( 5 0 0 ) . j s o n ( {  
                         s u c c e s s :   f a l s e ,  
                         e r r o r :   e r r o r . m e s s a g e  
                 } ) ;  
         }  
 } ;  
  
 / /   @ d e s c         U p d a t e   o r d e r   ( A d m i n )  
 / /   @ r o u t e       P U T   / a p i / a d m i n / o r d e r s / : i d  
 / /   @ a c c e s s     P r i v a t e / A d m i n  
 e x p o r t s . u p d a t e O r d e r   =   a s y n c   ( r e q ,   r e s )   = >   {  
         t r y   {  
                 c o n s t   o r d e r   =   a w a i t   O r d e r . f i n d B y I d A n d U p d a t e ( r e q . p a r a m s . i d ,   r e q . b o d y ,   {  
                         n e w :   t r u e ,  
                         r u n V a l i d a t o r s :   t r u e  
                 } ) ;  
  
                 i f   ( ! o r d e r )   {  
                         r e t u r n   r e s . s t a t u s ( 4 0 4 ) . j s o n ( {   s u c c e s s :   f a l s e ,   e r r o r :   ' O r d e r   n o t   f o u n d '   } ) ;  
                 }  
  
                 r e s . j s o n ( {  
                         s u c c e s s :   t r u e ,  
                         d a t a :   {   o r d e r   }  
                 } ) ;  
         }   c a t c h   ( e r r o r )   {  
                 l o g g e r . e r r o r ( ` U p d a t e   o r d e r   e r r o r :   $ { e r r o r . m e s s a g e } ` ) ;  
                 r e s . s t a t u s ( 5 0 0 ) . j s o n ( {  
                         s u c c e s s :   f a l s e ,  
                         e r r o r :   e r r o r . m e s s a g e  
                 } ) ;  
         }  
 } ;  
 