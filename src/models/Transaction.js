import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    ref: 'User'
  },
  userName: {
    type: String,
    required: false
  },
  type: {
    type: String,
    required: true,
    enum: [
      'recharge',
      'withdraw',
      'daily_income',
      'referral_income',
      'coupon_redeem',
      'signup_bonus',
      'level_reward',
      'social_task_reward',
      'ecommerce_purchase',
      'spin_reward',
      'mystery_box_reward',
      'streak_reward',
      'bonus'
    ]
  },
  amount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'approved', 'rejected', 'completed'],
    default: 'pending'
  },
  transactionId: {
    type: String,
    required: true,
    unique: true
  },
  description: {
    type: String,
    required: true
  },
  // For withdraw transactions
  withdrawalMethod: {
    type: String
  },
  withdrawalAccountName: {
    type: String
  },
  withdrawalAccountNumber: {
    type: String
  },
  withdrawalNumber: {
    type: String
  },
  withdrawalFee: {
    type: Number,
    default: 0
  },
  amountAfterFee: {
    type: Number,
    default: 0
  },
  // For recharge transactions
  paymentMethod: {
    type: String,
    enum: ['easypaisa', 'jazzcash', 'bank', 'EasyPaisa', 'JazzCash', 'Bank']
  },
  paymentAccountName: {
    type: String
  },
  paymentNumber: {
    type: String
  },
  userTransactionId: {
    type: String,
    default: null
  },
  // For coupon redeem
  couponCode: {
    type: String
  },
  // For referral income
  referredUser: {
    type: String,
    ref: 'User'
  },
  referralLevel: {
    type: String,
    enum: ['A', 'B', 'C']
  }
}, {
  timestamps: true
});

// Performance Indexes
transactionSchema.index({ userId: 1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ createdAt: -1 });
transactionSchema.index({ status: 1, createdAt: -1 });
transactionSchema.index({ status: 1, type: 1, createdAt: -1 });

// Generate transaction ID
transactionSchema.pre('save', function(next) {
  if (!this.transactionId) {
    this.transactionId = 'TXN' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();
  }
  next();
});

const Transaction = mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);

export default Transaction; 
