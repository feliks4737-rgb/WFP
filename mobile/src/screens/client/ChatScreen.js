import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import API from '@api';

const ChatScreen = ({navigation}) => {
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadChats();
  }, []);

  const loadChats = async () => {
    setIsLoading(true);
    try {
      const response = await API.getChats();
      setChats(response.data);
    } catch (error) {
      console.error('Failed to load chats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectChat = async chat => {
    setSelectedChat(chat);
    try {
      const response = await API.getMessages(chat.id);
      setMessages(response.data.reverse());
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim()) return;

    try {
      const newMessage = {
        id: Date.now().toString(),
        chatId: selectedChat.id,
        sender: {id: 'user', name: 'Вы'},
        content: messageText,
        timestamp: new Date().toISOString(),
      };

      setMessages([...messages, newMessage]);
      setMessageText('');

      await API.sendMessage(selectedChat.id, messageText);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const renderChatItem = ({item}) => (
    <TouchableOpacity
      style={[styles.chatItem, selectedChat?.id === item.id && styles.chatItemActive]}
      onPress={() => handleSelectChat(item)}>
      <View style={styles.chatAvatar}>
        <Icon
          name={item.type === 'support' ? 'headset' : 'sparkles'}
          size={20}
          color="white"
        />
      </View>
      <View style={styles.chatContent}>
        <Text style={styles.chatName}>
          {item.type === 'support' ? 'Служба поддержки' : 'AI-Консультант'}
        </Text>
        <Text style={styles.lastMessage} numberOfLines={1}>
          {item.lastMessage?.content || 'Нет сообщений'}
        </Text>
      </View>
      {item.unreadCount > 0 && (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadText}>{item.unreadCount}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderMessage = ({item}) => (
    <View style={[styles.message, item.sender.id === 'user' && styles.messageUser]}>
      {item.sender.id !== 'user' && (
        <View style={styles.messageAvatar}>
          <Icon name={selectedChat?.type === 'support' ? 'headset' : 'sparkles'} size={14} color="white" />
        </View>
      )}
      <View
        style={[
          styles.messageBubble,
          item.sender.id === 'user' && styles.messageBubbleUser,
        ]}>
        <Text
          style={[
            styles.messageText,
            item.sender.id === 'user' && styles.messageTextUser,
          ]}>
          {item.content}
        </Text>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {!selectedChat ? (
        <>
          <TouchableOpacity
            style={styles.createChatButton}
            onPress={() => {
              // Create new chat with support
              const newChat = {
                id: Date.now().toString(),
                type: 'support',
                unreadCount: 0,
                lastMessage: null,
              };
              handleSelectChat(newChat);
            }}>
            <Icon name="add" size={20} color="white" />
            <Text style={styles.createChatText}>Новый чат с поддержкой</Text>
          </TouchableOpacity>

          <FlatList
            data={chats}
            keyExtractor={item => item.id}
            renderItem={renderChatItem}
            contentContainerStyle={styles.chatList}
          />
        </>
      ) : (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.chatContainer}>
          <View style={styles.chatHeader}>
            <TouchableOpacity onPress={() => setSelectedChat(null)}>
              <Icon name="arrow-back" size={24} color="#2196F3" />
            </TouchableOpacity>
            <Text style={styles.chatHeaderTitle}>
              {selectedChat.type === 'support' ? 'Служба поддержки' : 'AI-Консультант'}
            </Text>
            <View style={styles.spacer} />
          </View>

          <FlatList
            data={messages}
            keyExtractor={item => item.id}
            renderItem={renderMessage}
            contentContainerStyle={styles.messageList}
            inverted
          />

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Сообщение..."
              value={messageText}
              onChangeText={setMessageText}
              multiline
            />
            <TouchableOpacity
              style={styles.sendButton}
              onPress={handleSendMessage}
              disabled={!messageText.trim()}>
              <Icon name="send" size={20} color="white" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  createChatButton: {
    backgroundColor: '#2196F3',
    marginHorizontal: 15,
    marginVertical: 10,
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  createChatText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  chatList: {
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  chatItem: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatItemActive: {
    backgroundColor: '#E3F2FD',
  },
  chatAvatar: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  chatContent: {
    flex: 1,
  },
  chatName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 3,
  },
  lastMessage: {
    fontSize: 12,
    color: '#999',
  },
  unreadBadge: {
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unreadText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  chatContainer: {
    flex: 1,
  },
  chatHeader: {
    backgroundColor: 'white',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  chatHeaderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  spacer: {
    flex: 1,
  },
  messageList: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  message: {
    flexDirection: 'row',
    marginVertical: 5,
    alignItems: 'flex-end',
    gap: 8,
  },
  messageUser: {
    justifyContent: 'flex-end',
  },
  messageAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  messageBubble: {
    maxWidth: '80%',
    backgroundColor: '#E8E8E8',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  messageBubbleUser: {
    backgroundColor: '#2196F3',
  },
  messageText: {
    fontSize: 14,
    color: '#333',
  },
  messageTextUser: {
    color: 'white',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: 'white',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 14,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: '#2196F3',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ChatScreen;
