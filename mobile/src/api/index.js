import client from './client';

const API = {
  // Auth
  login: (email: string, password: string) =>
    client.post('/auth/login', {email, password}),
  register: (email: string, password: string, name: string, phone: string) =>
    client.post('/auth/register', {email, password, name, phone}),
  logout: () => client.post('/auth/logout'),

  // Services
  getServices: (category?: string) =>
    client.get('/services', {params: {category}}),
  getServiceById: (id: string) => client.get(`/services/${id}`),
  searchServices: (query: string) =>
    client.get('/services/search', {params: {q: query}}),

  // Cart
  getCart: () => client.get('/cart'),
  addToCart: (serviceId: string, quantity: number) =>
    client.post('/cart/items', {serviceId, quantity}),
  updateCartItem: (itemId: string, quantity: number) =>
    client.put(`/cart/items/${itemId}`, {quantity}),
  removeFromCart: (itemId: string) => client.delete(`/cart/items/${itemId}`),
  clearCart: () => client.delete('/cart'),

  // Orders
  getOrders: () => client.get('/orders'),
  getOrderById: (id: string) => client.get(`/orders/${id}`),
  createOrder: (data: object) => client.post('/orders', data),
  updateOrder: (id: string, data: object) => client.put(`/orders/${id}`, data),
  cancelOrder: (id: string) => client.post(`/orders/${id}/cancel`),

  // Chats
  getChats: () => client.get('/chats'),
  getChatById: (id: string) => client.get(`/chats/${id}`),
  createChat: (type: string) => client.post('/chats', {type}),
  sendMessage: (chatId: string, content: string) =>
    client.post(`/chats/${chatId}/messages`, {content}),
  getMessages: (chatId: string, limit: number = 50) =>
    client.get(`/chats/${chatId}/messages`, {params: {limit}}),

  // Payment
  createPaymentIntent: (orderId: string, amount: number) =>
    client.post('/payments/intent', {orderId, amount}),
  confirmPayment: (orderId: string, paymentMethodId: string) =>
    client.post('/payments/confirm', {orderId, paymentMethodId}),
  createPayment: (orderId: string, paymentMethod: string, amount: number) =>
    client.post('/payments', {orderId, paymentMethod, amount}),
  getPayments: () => client.get('/payments'),
  getPaymentById: (id: string) => client.get(`/payments/${id}`),

  // Wallet & Cashback
  getWallet: () => client.get('/wallet'),
  getCashbackHistory: () => client.get('/wallet/history'),
  withdrawCashback: (amount: number, bankAccount: object) =>
    client.post('/wallet/withdraw', {amount, bankAccount}),
  getBankAccount: () => client.get('/wallet/bank-account'),
  updateBankAccount: (bankAccount: object) =>
    client.put('/wallet/bank-account', bankAccount),

  // Profile
  getProfile: () => client.get('/profile'),
  updateProfile: (data: object) => client.put('/profile', data),
  changePassword: (oldPassword: string, newPassword: string) =>
    client.post('/profile/change-password', {oldPassword, newPassword}),

  // Admin
  adminGetOrders: () => client.get('/admin/orders'),
  adminUpdateOrder: (id: string, data: object) =>
    client.put(`/admin/orders/${id}`, data),
  adminGetServices: () => client.get('/admin/services'),
  adminCreateService: (data: object) => client.post('/admin/services', data),
  adminUpdateService: (id: string, data: object) =>
    client.put(`/admin/services/${id}`, data),
  adminDeleteService: (id: string) => client.delete(`/admin/services/${id}`),
  adminGetChats: () => client.get('/admin/chats'),
  adminSendChatMessage: (chatId: string, content: string) =>
    client.post(`/admin/chats/${chatId}/messages`, {content}),
};

export default API;
