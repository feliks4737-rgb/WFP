const express = require('express');
const {
  createPayment,
  getPayments,
  getPaymentById,
  refundPayment,
  getAllPayments,
} = require('../controllers/paymentController');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();

// User routes
router.post('/', auth, createPayment);
router.get('/', auth, getPayments);
router.get('/:id', auth, getPaymentById);

// Admin routes
router.post('/:id/refund', auth, adminOnly, refundPayment);
router.get('/admin/all', auth, adminOnly, getAllPayments);

module.exports = router;
