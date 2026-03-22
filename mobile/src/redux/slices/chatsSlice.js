import {createSlice} from '@reduxjs/toolkit';

const chatsSlice = createSlice({
  name: 'chats',
  initialState: {
    items: [],
    selectedChat: null,
    messages: {},
    isLoading: false,
    error: null,
  },
  reducers: {
    setChats: (state, action) => {
      state.items = action.payload;
    },
    setSelectedChat: (state, action) => {
      state.selectedChat = action.payload;
    },
    setMessages: (state, action) => {
      const {chatId, messages} = action.payload;
      state.messages[chatId] = messages;
    },
    addMessage: (state, action) => {
      const {chatId, message} = action.payload;
      if (!state.messages[chatId]) {
        state.messages[chatId] = [];
      }
      state.messages[chatId].push(message);
    },
    clearMessages: (state, action) => {
      const chatId = action.payload;
      state.messages[chatId] = [];
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const {
  setChats,
  setSelectedChat,
  setMessages,
  addMessage,
  clearMessages,
  setLoading,
  setError,
} = chatsSlice.actions;
export default chatsSlice.reducer;
