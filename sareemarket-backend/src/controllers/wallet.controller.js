const { Wallet, Payout } = require('../models');
const logger = require('../utils/logger');

// @desc    Get wallet
// @route   GET /api/wallet
// @access  Private
exports.getWallet = async (req, res) => {
  try {
    const wallet = await Wallet.getOrCreate(req.user.id, req.user.role === 'seller' ? 'seller' : 'customer');

    res.json({
      success: true,
      data: { wallet }
    });
  } catch (error) {
    logger.error(`Get wallet error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get transactions
// @route   GET /api/wallet/transactions
// @access  Private
exports.getTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 20, type, category } = req.query;

    const wallet = await Wallet.findOne({
      $or: [{ user: req.user.id }, { shop: req.user.id }]
    });

    if (!wallet) {
      return res.json({
        success: true,
        data: {
          transactions: [],
          pagination: {
            page: 1,
            limit: 20,
            total: 0,
            pages: 0
          }
        }
      });
    }

    const result = wallet.getTransactions({ page, limit, type, category });

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error(`Get transactions error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Deposit money
// @route   POST /api/wallet/deposit
// @access  Private
exports.deposit = async (req, res) => {
  try {
    const { amount, paymentMethod } = req.body;

    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Amount must be positive'
      });
    }

    const wallet = await Wallet.getOrCreate(req.user.id, 'customer');

    // TODO: Integrate with payment gateway
    // For now, just credit the wallet
    await wallet.credit(
      amount,
      `Deposit via ${paymentMethod}`,
      'deposit',
      null,
      { paymentMethod }
    );

    res.json({
      success: true,
      message: 'Deposit successful',
      data: { wallet }
    });
  } catch (error) {
    logger.error(`Deposit error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Withdraw money
// @route   POST /api/wallet/withdraw
// @access  Private
exports.withdraw = async (req, res) => {
  try {
    const { amount, bankDetails } = req.body;

    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Amount must be positive'
      });
    }

    const wallet = await Wallet.getOrCreate(req.user.id, 'customer');

    if (wallet.balance < amount) {
      return res.status(400).json({
        success: false,
        error: 'Insufficient balance'
      });
    }

    await wallet.debit(
      amount,
      'Withdrawal to bank account',
      'withdrawal',
      null,
      { bankDetails }
    );

    res.json({
      success: true,
      message: 'Withdrawal initiated',
      data: { wallet }
    });
  } catch (error) {
    logger.error(`Withdraw error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get payouts (seller)
// @route   GET /api/wallet/payouts
// @access  Private/Seller
exports.getPayouts = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;

    const query = { shop: req.user.shop };
    if (status) query.status = status;

    const payouts = await Payout.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Payout.countDocuments(query);

    res.json({
      success: true,
      data: {
        payouts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get payouts error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Request payout (seller)
// @route   POST /api/wallet/payouts/request
// @access  Private/Seller
exports.requestPayout = async (req, res) => {
  try {
    const { amount } = req.body;

    const { Shop } = require('../models');
    const shop = await Shop.findOne({ owner: req.user.id });

    if (!shop) {
      return res.status(404).json({
        success: false,
        error: 'Shop not found'
      });
    }

    const wallet = await Wallet.getOrCreate(shop._id, 'seller');

    if (wallet.balance < amount) {
      return res.status(400).json({
        success: false,
        error: 'Insufficient balance'
      });
    }

    // Create payout request
    const payout = await Payout.create({
      shop: shop._id,
      amount,
      bankDetails: shop.bankDetails
    });

    // Hold the amount
    await wallet.hold(amount);

    res.json({
      success: true,
      message: 'Payout request created',
      data: { payout }
    });
  } catch (error) {
    logger.error(`Request payout error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get all wallets (admin)
// @route   GET /api/wallet/all
// @access  Private/Admin
exports.getAllWallets = async (req, res) => {
  try {
    const { page = 1, limit = 20, type } = req.query;

    const query = {};
    if (type) query.type = type;

    const wallets = await Wallet.find(query)
      .populate('user', 'name email')
      .populate('shop', 'name')
      .sort({ balance: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Wallet.countDocuments(query);

    res.json({
      success: true,
      data: {
        wallets,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error(`Get all wallets error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Process payout (admin)
// @route   PUT /api/wallet/payouts/:id/process
// @access  Private/Admin
exports.processPayout = async (req, res) => {
  try {
    const { status, utrNumber, failureReason } = req.body;

    const payout = await Payout.findById(req.params.id);

    if (!payout) {
      return res.status(404).json({
        success: false,
        error: 'Payout not found'
      });
    }

    payout.status = status;
    if (utrNumber) payout.utrNumber = utrNumber;
    if (failureReason) payout.failureReason = failureReason;
    payout.processedAt = new Date();
    payout.processedBy = req.user.id;
    await payout.save();

    // Update wallet
    const wallet = await Wallet.findOne({ shop: payout.shop });
    if (wallet) {
      if (status === 'completed') {
        await wallet.releaseHold(payout.amount);
        await wallet.debit(
          payout.amount,
          'Payout processed',
          'payout',
          payout
        );
      } else if (status === 'failed') {
        await wallet.releaseHold(payout.amount);
      }
    }

    res.json({
      success: true,
      message: `Payout ${status}`,
      data: { payout }
    });
  } catch (error) {
    logger.error(`Process payout error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
