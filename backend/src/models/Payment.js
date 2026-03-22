const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'RUB',
    },
    paymentMethod: {
      type: String,
      enum: ['card', 'cash', 'yandex_split', 'yandex_pay', 'sber_pay', 't_pay'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
      default: 'pending',
    },
    transactionId: String,
    externalId: String,
    metadata: {
      cardLast4: String,
      bankName: String,
      paymentDetails: mongoose.Schema.Types.Mixed,
    },
    cashbackAmount: Number,
    cashbackPercent: {
      type: Number,
      default: 2,
    },
    receipt: {
      url: String,
      id: String,
    },
    errorMessage: String,
    failureReason: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);
