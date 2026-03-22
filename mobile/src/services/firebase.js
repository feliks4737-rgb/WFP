import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getBytes } from 'firebase/storage';
import { getAuth } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Firebase конфигурация
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || 'YOUR_API_KEY',
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || 'your-project.firebaseapp.com',
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || 'your-project',
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || 'your-project.appspot.com',
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || 'your-id',
  appId: process.env.REACT_APP_FIREBASE_APP_ID || 'your-app-id',
};

// Инициализация Firebase
const app = initializeApp(firebaseConfig);

// Сервисы
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);

// Функции для работы с облачными данными пользователя
export const saveUserDataToCloud = async (userId, userData) => {
  try {
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, {
      ...userData,
      syncedAt: new Date().toISOString(),
    }, { merge: true });
    return true;
  } catch (error) {
    console.error('Error saving to cloud:', error);
    return false;
  }
};

export const getUserDataFromCloud = async (userId) => {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    return userSnap.exists() ? userSnap.data() : null;
  } catch (error) {
    console.error('Error fetching from cloud:', error);
    return null;
  }
};

// Локальное хранилище (AsyncStorage)
export const saveUserDataLocally = async (userId, userData) => {
  try {
    await AsyncStorage.setItem(
      `user_${userId}`,
      JSON.stringify({
        ...userData,
        syncedAt: new Date().toISOString(),
      })
    );
    return true;
  } catch (error) {
    console.error('Error saving locally:', error);
    return false;
  }
};

export const getUserDataLocally = async (userId) => {
  try {
    const data = await AsyncStorage.getItem(`user_${userId}`);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error fetching locally:', error);
    return null;
  }
};

// Синхронизация данных (облако + локальное хранилище)
export const syncUserData = async (userId, userData) => {
  const cloudSaved = await saveUserDataToCloud(userId, userData);
  const locallySaved = await saveUserDataLocally(userId, userData);
  return { cloudSaved, locallySaved };
};

// Сохранить чаты в облако
export const saveChatToCloud = async (userId, chatId, chatData) => {
  try {
    const chatRef = doc(db, 'users', userId, 'chats', chatId);
    await setDoc(chatRef, {
      ...chatData,
      syncedAt: new Date().toISOString(),
    }, { merge: true });
    return true;
  } catch (error) {
    console.error('Error saving chat to cloud:', error);
    return false;
  }
};

// Получить чаты из облака
export const getChatsFromCloud = async (userId) => {
  try {
    const chatsRef = collection(db, 'users', userId, 'chats');
    // Note: In real app, would use getDocs() and query builder
    return [];
  } catch (error) {
    console.error('Error fetching chats from cloud:', error);
    return [];
  }
};

// Сохранить сообщение
export const saveMessageToCloud = async (userId, chatId, messageData) => {
  try {
    const messageRef = doc(
      db,
      'users',
      userId,
      'chats',
      chatId,
      'messages',
      messageData.id
    );
    await setDoc(messageRef, {
      ...messageData,
      timestamp: new Date().toISOString(),
    });
    return true;
  } catch (error) {
    console.error('Error saving message:', error);
    return false;
  }
};

// Загрузить файл в облако хранилище
export const uploadFileToCloud = async (userId, filePath, fileData) => {
  try {
    const storageRef = ref(storage, `users/${userId}/${filePath}`);
    await uploadBytes(storageRef, fileData);
    return storageRef.fullPath;
  } catch (error) {
    console.error('Error uploading file:', error);
    return null;
  }
};

export default {
  db,
  storage,
  auth,
  saveUserDataToCloud,
  getUserDataFromCloud,
  saveUserDataLocally,
  getUserDataLocally,
  syncUserData,
  saveChatToCloud,
  getChatsFromCloud,
  saveMessageToCloud,
  uploadFileToCloud,
};
