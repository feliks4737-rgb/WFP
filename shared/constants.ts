export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

export const STATUS_ENUM = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const ROLE_ENUM = {
  CLIENT: 'client',
  ADMIN: 'admin',
};

export const CHAT_TYPE_ENUM = {
  SUPPORT: 'support',
  AI: 'ai',
};

export const PAYMENT_METHOD_ENUM = {
  CARD: 'card',
  CASH: 'cash',
};

export const STATUS_COLORS = {
  pending: '#FFB800',
  confirmed: '#2196F3',
  in_progress: '#4CAF50',
  completed: '#8BC34A',
  cancelled: '#FF6B6B',
};

export const STATUS_TEXT = {
  pending: 'В ожидании',
  confirmed: 'Подтверждено',
  in_progress: 'В процессе',
  completed: 'Завершено',
  cancelled: 'Отменено',
};
