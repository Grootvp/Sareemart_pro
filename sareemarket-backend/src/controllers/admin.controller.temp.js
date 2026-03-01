
// @desc    Get all products (Admin)
// @route   GET /api/admin/products
// @access  Private/Admin
exports.getAllProducts = async (req, res) => {
    try {
        const { page = 1, limit = 20, search, status, category, shop } = req.query;

        const query = {};
        if (status) query.status = status;
        if (category) query.category = category;
        if (shop) query.shop = shop;
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { sku: { $regex: search, $options: 'i' } }
            ];
        }

        const products = await Product.find(query)
            .populate('shop', 'name slug')
            .populate('category', 'name')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        const total = await Product.countDocuments(query);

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
        logger.error(`Get all products error: ${error.message}`);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get single product (Admin)
// @route   GET /api/admin/products/:id
// @access  Private/Admin
exports.getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('shop', 'name slug owner email phone')
            .populate('category', 'name')
            .populate('reviews');

        if (!product) {
            return res.status(404).json({ success: false, error: 'Product not found' });
        }

        // Get product stats
        const orderCount = await Order.countDocuments({ 'items.product': product._id });
        const revenue = await Order.aggregate([
            { $unwind: '$items' },
            { $match: { 'items.product': product._id, status: { $in: ['delivered', 'shipped'] } } },
            { $group: { _id: null, total: { $sum: '$items.total' } } }
        ]);

        res.json({
            success: true,
            data: {
                product,
                stats: {
                    orders: orderCount,
                    revenue: revenue[0]?.total || 0
                }
            }
        });
    } catch (error) {
        logger.error(`Get product error: ${error.message}`);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Update product (Admin)
// @route   PUT /api/admin/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!product) {
            return res.status(404).json({ success: false, error: 'Product not found' });
        }

        res.json({
            success: true,
            data: { product }
        });
    } catch (error) {
        logger.error(`Update product error: ${error.message}`);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Delete product (Admin)
// @route   DELETE /api/admin/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, error: 'Product not found' });
        }

        await product.deleteOne();

        res.json({
            success: true,
            data: {}
        });
    } catch (error) {
        logger.error(`Delete product error: ${error.message}`);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get all orders (Admin)
// @route   GET /api/admin/orders
// @access  Private/Admin
exports.getAllOrders = async (req, res) => {
    try {
        const { page = 1, limit = 20, search, status, paymentStatus } = req.query;

        const query = {};
        if (status) query.status = status;
        if (paymentStatus) query.paymentStatus = paymentStatus;

        if (search) {
            // Search by Order ID or User Name
            const users = await User.find({ name: { $regex: search, $options: 'i' } }).select('_id');
            const userIds = users.map(u => u._id);

            let orderIdMatch = null;
            try {
                if (search.match(/^[0-9a-fA-F]{24}$/)) {
                    orderIdMatch = search;
                }
            } catch (e) { }

            query.$or = [];
            if (orderIdMatch) query.$or.push({ _id: orderIdMatch });
            if (userIds.length > 0) query.$or.push({ user: { $in: userIds } });

            if (query.$or.length === 0) delete query.$or;
        }

        const orders = await Order.find(query)
            .populate('user', 'name email')
            .populate('items.product', 'name images')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        const total = await Order.countDocuments(query);

        res.json({
            success: true,
            data: {
                orders,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / limit)
                }
            }
        });
    } catch (error) {
        logger.error(`Get all orders error: ${error.message}`);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Get single order (Admin)
// @route   GET /api/admin/orders/:id
// @access  Private/Admin
exports.getOrder = async (req, res) => {
    const { id } = req.params;
    try {
        const order = await Order.findById(id)
            .populate('user', 'name email phone')
            .populate('items.product', 'name images price shop')
            .populate({
                path: 'items.product',
                populate: { path: 'shop', select: 'name' }
            });

        if (!order) {
            return res.status(404).json({ success: false, error: 'Order not found' });
        }

        res.json({
            success: true,
            data: { order }
        });
    } catch (error) {
        logger.error(`Get order error: ${error.message}`);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// @desc    Update order (Admin)
// @route   PUT /api/admin/orders/:id
// @access  Private/Admin
exports.updateOrder = async (req, res) => {
    try {
        const order = await Order.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!order) {
            return res.status(404).json({ success: false, error: 'Order not found' });
        }

        res.json({
            success: true,
            data: { order }
        });
    } catch (error) {
        logger.error(`Update order error: ${error.message}`);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
