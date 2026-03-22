const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const {auth, adminOnly} = require('../middleware/auth');

// Client routes
router.get('/', auth, orderController.getOrders);
router.get('/:id', auth, orderController.getOrderById);
router.post('/', auth, orderController.createOrder);
router.post('/:id/cancel', auth, orderController.cancelOrder);
router.put('/:id', auth, orderController.updateOrder);

// Admin routes
router.get('/admin/all', auth, adminOnly, orderController.adminGetOrders);
router.put('/admin/:id', auth, adminOnly, orderController.adminUpdateOrder);

module.exports = router;
