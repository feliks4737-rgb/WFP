const Wallet = require('../models/Wallet');
const User = require('../models/User');
const Payment = require('../models/Payment');

// Получить кэшбек (кошелек) пользователя
exports.getWallet = async (req, res) => {
  try {
    let wallet = await Wallet.findOne({ userId: req.user._id });
    if (!wallet) {
      wallet = new Wallet({ userId: req.user._id });
      await wallet.save();
    }
    res.json(wallet);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Получить историю кэшбека
exports.getCashbackHistory = async (req, res) => {
  try {
    const wallet = await Wallet.findOne({ userId: req.user._id });
    if (!wallet) {
      return res.json({ transactions: [] });
    }
    res.json({ transactions: wallet.transactions });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Вывести кэшбек на банковский счет
exports.withdrawCashback = async (req, res) => {
  try {
    const { amount, bankAccount } = req.body;
    const userId = req.user._id;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Неверная сумма' });
    }

    const wallet = await Wallet.findOne({ userId });
    if (!wallet) {
      return res.status(404).json({ message: 'Кошелек не найден' });
    }

    if (wallet.cashbackBalance < amount) {
      return res.status(400).json({ message: 'Недостаточно кэшбека' });
    }

    const user = await User.findById(userId);
    if (!bankAccount && !user.bankAccount) {
      return res.status(400).json({ message: 'Банковский счет не указан' });
    }

    // Обновляем/сохраняем банковский счет
    if (bankAccount) {
      user.bankAccount = bankAccount;
      await user.save();
    }

    // Создаем транзакцию вывода
    const transactionId = `WITHDRAW_${Date.now()}`;
    wallet.cashbackBalance -= amount;
    wallet.totalCashbackWithdrawn += amount;
    wallet.lastWithdrawalDate = new Date();
    wallet.transactions.push({
      id: transactionId,
      type: 'withdrawn',
      amount,
      description: `Вывод ${amount}₽ на счет`,
      status: 'pending',
      transactionId,
    });

    await wallet.save();

    // Обновляем user
    await User.findByIdAndUpdate(userId, {
      cashbackBalance: wallet.cashbackBalance,
    });

    res.json({
      message: 'Заявка на вывод принята',
      transaction: {
        id: transactionId,
        amount,
        status: 'pending',
      },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Админ: перевести кэшбек на счет пользователя
exports.transferCashbackToUserAccount = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Доступ запрещен' });
    }

    const { userId, amount, description } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Неверная сумма' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    if (!user.bankAccount || !user.bankAccount.isVerified) {
      return res.status(400).json({ message: 'Банковский счет не подтвержден' });
    }

    let wallet = await Wallet.findOne({ userId });
    if (!wallet) {
      wallet = new Wallet({ userId });
    }

    const transactionId = `ADMIN_TRANSFER_${Date.now()}`;

    // Добавляем операцию в кошелек (условно начисляем кэшбек через админа)
    wallet.cashbackBalance += amount;
    wallet.totalCashbackEarned += amount;
    wallet.transactions.push({
      id: transactionId,
      type: 'earned',
      amount,
      description: description || `Начисление кэшбека администратором`,
      status: 'success',
      transactionId,
    });

    await wallet.save();

    // Обновляем user
    await User.findByIdAndUpdate(userId, {
      cashbackBalance: wallet.cashbackBalance,
      totalCashbackEarned: user.totalCashbackEarned + amount,
    });

    res.json({
      message: 'Кэшбек успешно переведен',
      transaction: {
        id: transactionId,
        userId,
        amount,
        status: 'success',
        timestamp: new Date(),
      },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Админ: получить статистику кэшбека
exports.getCashbackStats = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Доступ запрещен' });
    }

    const totalCashbackEarned = await Wallet.aggregate([
      { $group: { _id: null, total: { $sum: '$totalCashbackEarned' } } },
    ]);

    const totalCashbackWithdrawn = await Wallet.aggregate([
      { $group: { _id: null, total: { $sum: '$totalCashbackWithdrawn' } } },
    ]);

    const totalCashbackBalance = await Wallet.aggregate([
      { $group: { _id: null, total: { $sum: '$cashbackBalance' } } },
    ]);

    const usersWithCashback = await Wallet.countDocuments({
      cashbackBalance: { $gt: 0 },
    });

    res.json({
      totalCashbackEarned: totalCashbackEarned[0]?.total || 0,
      totalCashbackWithdrawn: totalCashbackWithdrawn[0]?.total || 0,
      totalCashbackBalance: totalCashbackBalance[0]?.total || 0,
      usersWithCashback,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Админ: получить все кошельки пользователей
exports.getAllWallets = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Доступ запрещен' });
    }

    const { sortBy = 'cashbackBalance', sort = -1 } = req.query;
    const wallets = await Wallet.find()
      .populate('userId', 'name email phone')
      .sort({ [sortBy]: sort })
      .limit(50);

    res.json(wallets);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Получить банковский счет пользователя
exports.getBankAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    res.json({ bankAccount: user.bankAccount });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Обновить банковский счет пользователя
exports.updateBankAccount = async (req, res) => {
  try {
    const { bankName, accountNumber, cardNumber, holderName } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        bankAccount: {
          bankName,
          accountNumber,
          cardNumber,
          cardLastFour: cardNumber?.slice(-4),
          holderName,
          isVerified: false, // Требует подтверждения
        },
      },
      { new: true }
    );

    res.json({
      message: 'Банковский счет обновлен',
      bankAccount: user.bankAccount,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
