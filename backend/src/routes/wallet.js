const express = require('express');
const {
  getWallet,
  getCashbackHistory,
  withdrawCashback,
  transferCashbackToUserAccount,
  getCashbackStats,
  getAllWallets,
  getBankAccount,
  updateBankAccount,
} = require('../controllers/walletController');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// User routes
router.get('/', auth, getWallet);
router.get('/history', auth, getCashbackHistory);
router.post('/withdraw', auth, withdrawCashback);
router.get('/bank-account', auth, getBankAccount);
router.put('/bank-account', auth, updateBankAccount);

// Admin routes
router.post('/admin/transfer', auth, adminOnly, transferCashbackToUserAccount);
router.get('/admin/stats', auth, adminOnly, getCashbackStats);
router.get('/admin/all', auth, adminOnly, getAllWallets);

module.exports = router;
