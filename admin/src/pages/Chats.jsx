import React, {useEffect, useState} from 'react';
import {
  Container,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Button,
  TextField,
  Box,
  Badge,
} from '@mui/material';
import API from '../api';

const Chats = () => {
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');

  useEffect(() => {
    loadChats();
  }, []);

  const loadChats = async () => {
    try {
      const response = await API.get('/admin/chats');
      setChats(response.data);
    } catch (error) {
      console.error('Failed to load chats:', error);
    }
  };

  const handleSelectChat = async chat => {
    setSelectedChat(chat);
    try {
      const response = await API.get(`/chats/${chat.id}/messages`);
      setMessages(response.data);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || !selectedChat) return;

    try {
      const response = await API.post(`/admin/chats/${selectedChat.id}/messages`, {
        content: messageText,
      });
      setMessages([...messages, response.data]);
      setMessageText('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  return (
    <Container maxWidth="lg" sx={{py: 4, display: 'flex', gap: 3, height: 'calc(100vh - 120px)'}}>
      <Box sx={{flex: '0 0 30%', display: 'flex', flexDirection: 'column', border: '1px solid #e0e0e0', borderRadius: 1}}>
        <Typography variant="h6" sx={{p: 2, borderBottom: '1px solid #e0e0e0'}}>
          Чаты поддержки
        </Typography>
        <Box sx={{overflowY: 'auto', flex: 1}}>
          {chats.map(chat => (
            <Box
              key={chat.id}
              onClick={() => handleSelectChat(chat)}
              sx={{
                p: 2,
                borderBottom: '1px solid #f0f0f0',
                cursor: 'pointer',
                backgroundColor: selectedChat?.id === chat.id ? '#f5f5f5' : 'white',
                '&:hover': {backgroundColor: '#f9f9f9'},
              }}>
              <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <Typography variant="body2" sx={{fontWeight: 500}}>
                  {chat.userId?.name || 'Клиент'}
                </Typography>
                {chat.unreadCount > 0 && (
                  <Badge badgeContent={chat.unreadCount} color="error" />
                )}
              </Box>
              <Typography variant="caption" sx={{color: '#999', display: 'block', mt: 0.5}}>
                {chat.lastMessage?.content || 'Нет сообщений'}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      <Box sx={{flex: 1, display: 'flex', flexDirection: 'column', border: '1px solid #e0e0e0', borderRadius: 1}}>
        {selectedChat ? (
          <>
            <Box sx={{p: 2, borderBottom: '1px solid #e0e0e0'}}>
              <Typography variant="h6">
                Чат с {selectedChat.userId?.name || 'Клиентом'}
              </Typography>
              <Typography variant="caption" sx={{color: '#999'}}>
                {selectedChat.type === 'support' ? 'Служба поддержки' : 'AI чат'}
              </Typography>
            </Box>

            <Box sx={{overflowY: 'auto', flex: 1, p: 2, display: 'flex', flexDirection: 'column-reverse'}}>
              {messages.map((msg, idx) => (
                <Box
                  key={idx}
                  sx={{
                    mb: 2,
                    display: 'flex',
                    justifyContent: msg.sender.id === 'admin' ? 'flex-end' : 'flex-start',
                  }}>
                  <Box
                    sx={{
                      maxWidth: '70%',
                      backgroundColor: msg.sender.id === 'admin' ? '#2196F3' : '#f0f0f0',
                      color: msg.sender.id === 'admin' ? 'white' : 'black',
                      p: 1.5,
                      borderRadius: 2,
                    }}>
                    <Typography variant="body2">{msg.content}</Typography>
                    <Typography variant="caption" sx={{color: 'inherit', opacity: 0.7}}>
                      {new Date(msg.createdAt).toLocaleTimeString()}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>

            <Box sx={{p: 2, borderTop: '1px solid #e0e0e0', display: 'flex', gap: 1}}>
              <TextField
                fullWidth
                size="small"
                placeholder="Сообщение..."
                value={messageText}
                onChange={e => setMessageText(e.target.value)}
                onKeyPress={e => {
                  if (e.key === 'Enter') {
                    handleSendMessage();
                  }
                }}
              />
              <Button variant="contained" onClick={handleSendMessage}>
                Отправить
              </Button>
            </Box>
          </>
        ) : (
          <Box sx={{display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%'}}>
            <Typography variant="body2" sx={{color: '#999'}}>
              Выберите чат
            </Typography>
          </Box>
        )}
      </Box>
    </Container>
  );
};

export default Chats;
