const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    chatId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chat',
      required: true,
    },
    sender: {
      id: mongoose.Schema.Types.ObjectId,
      name: String,
    },
    content: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['text', 'system'],
      default: 'text',
    },
    isAI: {
      type: Boolean,
      default: false,
    },
  },
  {timestamps: true},
);

module.exports = mongoose.model('Message', messageSchema);
