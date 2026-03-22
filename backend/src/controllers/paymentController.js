const Payment = require('../models/Payment');
const Order = require('../models/Order');
const User = require('../models/User');
const Wallet = require('../models/Wallet');

// Создать платеж
exports.createPayment = async (req, res) => {
  try {
    const { orderId, paymentMethod, amount } = req.body;
    const userId = req.user._id;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Заказ не найден' });
    }

    const payment = new Payment({
      orderId,
      userId,
      amount: amount || order.totalPrice,
      paymentMethod,
      status: 'processing',
    });

    // Имитация обработки платежа
    // В реальном приложении здесь будет интеграция с Сбер, Яндекс и т.д.
    if (paymentMethod === 'sber_pay') {
      payment.transactionId = `SBER_${Date.now()}`;
      payment.status = 'completed';
      payment.cashbackAmount = (amount * 2) / 100; // 2% кэшбека
    } else if (paymentMethod === 'cash') {
      payment.status = 'pending';
      payment.cashbackAmount = 0; // При оплате наличными кэшбек не начисляется
    } else if (paymentMethod === 'card') {
      payment.transactionId = `CARD_${Date.now()}`;
      payment.status = 'completed';
      payment.cashbackAmount = (amount * 2) / 100;
    }

    await payment.save();

    // Обновляем заказ
    order.paymentId = payment._id;
    order.paymentMethod = paymentMethod;
    order.cashbackEarned = payment.cashbackAmount;
    order.transactionId = payment.transactionId;

    if (payment.status === 'completed') {
      order.paymentStatus = 'paid';
      
      // Начисляем кэшбек
      let wallet = await Wallet.findOne({ userId });
      if (!wallet) {
        wallet = new Wallet({ userId });
      }
      wallet.cashbackBalance += payment.cashbackAmount;
      wallet.totalCashbackEarned += payment.cashbackAmount;
      wallet.transactions.push({
        id: `CASHBACK_${Date.now()}`,
        type: 'earned',
        amount: payment.cashbackAmount,
        description: `Кэшбек за заказ ${orderId}`,
        status: 'success',
        transactionId: payment.transactionId,
      });
      await wallet.save();

      // Обновляем User
      await User.findByIdAndUpdate(userId, {
        cashbackBalance: wallet.cashbackBalance,
        totalCashbackEarned: wallet.totalCashbackEarned,
      });
    }

    await order.save();

    res.status(201).json({
      payment: payment.toObject(),
      wallet: {
        cashbackBalance: (await Wallet.findOne({ userId }))?.cashbackBalance || 0,
      },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Получить платежи пользователя
exports.getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .populate('orderId')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Получить платеж по ID
exports.getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id).populate('orderId');
    if (!payment) {
      return res.status(404).json({ message: 'Платеж не найден' });
    }
    res.json(payment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Отменить платеж (для админов)
exports.refundPayment = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Доступ запрещен' });
    }

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ message: 'Платеж не найден' });
    }

    payment.status = 'refunded';
    await payment.save();

    // Отменяем кэшбек если он был начислен
    if (payment.cashbackAmount > 0) {
      const wallet = await Wallet.findOne({ userId: payment.userId });
      if (wallet) {
        wallet.cashbackBalance -= payment.cashbackAmount;
        wallet.transactions.push({
          id: `REFUND_${Date.now()}`,
          type: 'withdrawn',
          amount: payment.cashbackAmount,
          description: `Возврат кэшбека за заказ ${payment.orderId}`,
          status: 'success',
          transactionId: payment.transactionId,
        });
        await wallet.save();

        await User.findByIdAndUpdate(payment.userId, {
          cashbackBalance: wallet.cashbackBalance,
        });
      }
    }

    // Обновляем статус заказа
    const order = await Order.findById(payment.orderId);
    if (order) {
      order.paymentStatus = 'refunded';
      order.status = 'cancelled';
      await order.save();
    }

    res.json({ message: 'Платеж отменен', payment });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Получить все платежи (для админов)
exports.getAllPayments = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Доступ запрещен' });
    }

    const { status, paymentMethod, startDate, endDate } = req.query;
    let filter = {};

    if (status) filter.status = status;
    if (paymentMethod) filter.paymentMethod = paymentMethod;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const payments = await Payment.find(filter)
      .populate('userId', 'name email')
      .populate('orderId')
      .sort({ createdAt: -1 });

    const total = await Payment.countDocuments(filter);
    const totalAmount = await Payment.aggregate([
      { $match: filter },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    res.json({
      payments,
      total,
      totalAmount: totalAmount[0]?.total || 0,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
