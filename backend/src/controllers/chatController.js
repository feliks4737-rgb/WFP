const Chat = require('../models/Chat');
const Message = require('../models/Message');

exports.getChats = async (req, res) => {
  try {
    const chats = await Chat.find({
      $or: [{userId: req.user.id}, {participants: req.user.id}],
    })
      .populate('lastMessage')
      .sort({updatedAt: -1});
    res.json(chats);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.getChatById = async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.id);
    if (!chat) {
      return res.status(404).json({message: 'Chat not found'});
    }
    res.json(chat);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.createChat = async (req, res) => {
  try {
    const {type} = req.body;

    const chat = new Chat({
      userId: req.user.id,
      type: type || 'support',
      participants: [req.user.id],
    });

    await chat.save();
    res.status(201).json(chat);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const {content} = req.body;

    const message = new Message({
      chatId: req.params.chatId,
      sender: {id: req.user.id, name: req.user.name},
      content,
    });

    await message.save();

    await Chat.findByIdAndUpdate(req.params.chatId, {
      lastMessage: {content, timestamp: new Date()},
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.getMessages = async (req, res) => {
  try {
    const {limit = 50} = req.query;
    const messages = await Message.find({chatId: req.params.chatId})
      .limit(parseInt(limit))
      .sort({createdAt: -1});

    res.json(messages);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

// Admin
exports.adminGetChats = async (req, res) => {
  try {
    const chats = await Chat.find()
      .populate('userId')
      .populate('lastMessage')
      .sort({updatedAt: -1});
    res.json(chats);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.adminSendChatMessage = async (req, res) => {
  try {
    const {content} = req.body;

    const message = new Message({
      chatId: req.params.chatId,
      sender: {id: req.user.id, name: 'Admin'},
      content,
    });

    await message.save();

    await Chat.findByIdAndUpdate(req.params.chatId, {
      lastMessage: {content, timestamp: new Date()},
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};
