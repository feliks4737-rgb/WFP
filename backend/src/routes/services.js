const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const {auth, adminOnly} = require('../middleware/auth');

// Public routes
router.get('/', serviceController.getServices);
router.get('/search', serviceController.searchServices);
router.get('/:id', serviceController.getServiceById);

// Admin routes
router.get('/admin/all', auth, adminOnly, serviceController.adminGetServices);
router.post('/admin', auth, adminOnly, serviceController.adminCreateService);
router.put('/admin/:id', auth, adminOnly, serviceController.adminUpdateService);
router.delete('/admin/:id', auth, adminOnly, serviceController.adminDeleteService);

module.exports = router;
