const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const {auth, adminOnly} = require('../middleware/auth');

// Client routes
router.get('/', auth, chatController.getChats);
router.get('/:id', auth, chatController.getChatById);
router.post('/', auth, chatController.createChat);
router.post('/:chatId/messages', auth, chatController.sendMessage);
router.get('/:chatId/messages', auth, chatController.getMessages);

// Admin routes
router.get('/admin/all', auth, adminOnly, chatController.adminGetChats);
router.post('/admin/:chatId/messages', auth, adminOnly, chatController.adminSendChatMessage);

module.exports = router;
