// Types definitions for the app
export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: 'client' | 'admin';
  avatar?: string;
  createdAt: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  category: string;
  image: string;
  rating?: number;
  reviews?: number;
}

export interface CartItem {
  id: string;
  serviceId: string;
  quantity: number;
  price: number;
  service: Service;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  address: string;
  coordinates?: {lat: number; lng: number};
  createdAt: string;
  deliveryDate?: string;
  notes?: string;
}

export interface Message {
  id: string;
  chatId: string;
  sender: {id: string; name: string};
  content: string;
  type: 'text' | 'system';
  timestamp: string;
  isAI?: boolean;
}

export interface Chat {
  id: string;
  userId: string;
  type: 'support' | 'ai';
  participants: string[];
  lastMessage?: Message;
  unreadCount: number;
  createdAt: string;
}
