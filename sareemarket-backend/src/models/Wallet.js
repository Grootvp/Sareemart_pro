const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['credit', 'debit'],
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'INR'
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['order_payment', 'refund', 'payout', 'deposit', 'withdrawal', 
           'cashback', 'reward', 'adjustment', 'referral', 'other'],
    required: true
  },
  reference: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'referenceModel'
  },
  referenceModel: {
    type: String,
    enum: ['Order', 'Payout', 'Refund', 'Offer']
  },
  referenceNumber: String,
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'cancelled'],
    default: 'completed'
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  balanceAfter: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
});

const payoutSchema = new mongoose.Schema({
  shop: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shop',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'INR'
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'cancelled'],
    default: 'pending'
  },
  method: {
    type: String,
    enum: ['bank_transfer', 'upi', 'cheque'],
    default: 'bank_transfer'
  },
  bankDetails: {
    accountHolder: String,
    accountNumber: String,
    bankName: String,
    ifscCode: String,
    branchName: String
  },
  upiId: String,
  utrNumber: String,
  processedAt: Date,
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  failureReason: String,
  notes: String,
  orders: [{
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    amount: Number,
    commission: Number,
    netAmount: Number
  }]
}, {
  timestamps: true
});

const walletSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    unique: true,
    sparse: true
  },
  shop: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shop',
    unique: true,
    sparse: true
  },
  type: {
    type: String,
    enum: ['customer', 'seller'],
    required: true
  },
  balance: {
    type: Number,
    default: 0
  },
  holdBalance: {
    type: Number,
    default: 0
  },
  currency: {
    type: String,
    default: 'INR'
  },
  transactions: [transactionSchema],
  settings: {
    autoWithdrawal: { type: Boolean, default: false },
    withdrawalThreshold: { type: Number, default: 1000 },
    payoutSchedule: { type: String, enum: ['daily', 'weekly', 'biweekly', 'monthly'], default: 'weekly' }
  },
  stats: {
    totalCredited: { type: Number, default: 0 },
    totalDebited: { type: Number, default: 0 },
    totalOrders: { type: Number, default: 0 },
    totalPayouts: { type: Number, default: 0 }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
walletSchema.index({ user: 1 });
walletSchema.index({ shop: 1 });
walletSchema.index({ type: 1 });
walletSchema.index({ 'transactions.reference': 1 });

// Virtual for available balance
walletSchema.virtual('availableBalance').get(function() {
  return this.balance - this.holdBalance;
});

// Method to credit
walletSchema.methods.credit = async function(amount, description, category, reference = null, metadata = {}) {
  this.balance += amount;
  this.stats.totalCredited += amount;
  
  const transaction = {
    type: 'credit',
    amount,
    description,
    category,
    reference: reference?._id,
    referenceModel: reference?.constructor?.modelName,
    referenceNumber: reference?.orderNumber || reference?.payoutNumber,
    metadata,
    balanceAfter: this.balance
  };
  
  this.transactions.push(transaction);
  await this.save();
  
  return this.transactions[this.transactions.length - 1];
};

// Method to debit
walletSchema.methods.debit = async function(amount, description, category, reference = null, metadata = {}) {
  if (this.balance < amount) {
    throw new Error('Insufficient balance');
  }
  
  this.balance -= amount;
  this.stats.totalDebited += amount;
  
  const transaction = {
    type: 'debit',
    amount,
    description,
    category,
    reference: reference?._id,
    referenceModel: reference?.constructor?.modelName,
    referenceNumber: reference?.orderNumber || reference?.payoutNumber,
    metadata,
    balanceAfter: this.balance
  };
  
  this.transactions.push(transaction);
  await this.save();
  
  return this.transactions[this.transactions.length - 1];
};

// Method to hold amount
walletSchema.methods.hold = async function(amount) {
  if (this.balance < amount) {
    throw new Error('Insufficient balance');
  }
  this.holdBalance += amount;
  await this.save();
};

// Method to release hold
walletSchema.methods.releaseHold = async function(amount) {
  this.holdBalance = Math.max(0, this.holdBalance - amount);
  await this.save();
};

// Method to get transaction history
walletSchema.methods.getTransactions = function(options = {}) {
  const { page = 1, limit = 20, type, category, startDate, endDate } = options;
  
  let transactions = this.transactions;
  
  if (type) {
    transactions = transactions.filter(t => t.type === type);
  }
  
  if (category) {
    transactions = transactions.filter(t => t.category === category);
  }
  
  if (startDate) {
    transactions = transactions.filter(t => t.createdAt >= new Date(startDate));
  }
  
  if (endDate) {
    transactions = transactions.filter(t => t.createdAt <= new Date(endDate));
  }
  
  // Sort by date descending
  transactions.sort((a, b) => b.createdAt - a.createdAt);
  
  const start = (page - 1) * limit;
  const end = start + limit;
  
  return {
    transactions: transactions.slice(start, end),
    total: transactions.length,
    page,
    pages: Math.ceil(transactions.length / limit)
  };
};

// Static method to get or create wallet
walletSchema.statics.getOrCreate = async function(userId, type = 'customer') {
  const query = type === 'customer' ? { user: userId } : { shop: userId };
  
  let wallet = await this.findOne({ ...query, type });
  if (!wallet) {
    wallet = await this.create({
      ...query,
      type,
      balance: 0
    });
  }
  return wallet;
};

// Payout model
const Payout = mongoose.model('Payout', payoutSchema);

module.exports = { Wallet: mongoose.model('Wallet', walletSchema), Payout };
