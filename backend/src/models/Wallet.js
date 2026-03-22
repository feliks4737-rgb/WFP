const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    cashbackBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalCashbackEarned: {
      type: Number,
      default: 0,
    },
    totalCashbackWithdrawn: {
      type: Number,
      default: 0,
    },
    transactions: [
      {
        id: String,
        type: {
          type: String,
          enum: ['earned', 'withdrawn', 'pending'],
        },
        amount: Number,
        description: String,
        status: {
          type: String,
          enum: ['success', 'pending', 'failed'],
        },
        transactionId: String,
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    lastWithdrawalDate: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Wallet', walletSchema);
