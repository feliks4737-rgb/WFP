const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['client', 'admin'],
      default: 'client',
    },
    avatar: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Cashback и кошелек
    cashbackBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalCashbackEarned: {
      type: Number,
      default: 0,
    },
    // Реквизиты банка для выплат кэшбека
    bankAccount: {
      bankName: String,
      accountNumber: String,
      cardNumber: String,
      cardLastFour: String,
      holderName: String,
      isVerified: Boolean,
    },
    // Для интеграции платежных систем
    paymentAccounts: {
      sberPay: {
        connected: Boolean,
        externalId: String,
      },
      tPay: {
        connected: Boolean,
        externalId: String,
      },
      yandexPay: {
        connected: Boolean,
        externalId: String,
      },
    },
    addresses: [
      {
        label: String,
        street: String,
        city: String,
        zipCode: String,
        coordinates: {
          lat: Number,
          lng: Number,
        },
      },
    ],
  },
  {timestamps: true},
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
