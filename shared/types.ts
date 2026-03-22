export interface UserData {
  id: string;
  name: string;
  email: string;
  role: 'client' | 'admin';
  phone?: string;
  avatar?: string;
}

export interface ServiceData {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  category: string;
  image?: string;
  rating?: number;
  reviews?: number;
}

export interface OrderData {
  id: string;
  userId: string;
  items: OrderItem[];
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  address: string;
  coordinates?: {lat: number; lng: number};
  createdAt: string;
  deliveryDate?: string;
  notes?: string;
}

export interface OrderItem {
  serviceId: string;
  quantity: number;
  price: number;
}

export interface ChatData {
  id: string;
  userId: string;
  type: 'support' | 'ai';
  participants: string[];
  lastMessage?: MessageData;
  unreadCount: number;
  createdAt: string;
}

export interface MessageData {
  id: string;
  chatId: string;
  sender: {id: string; name: string};
  content: string;
  type: 'text' | 'system';
  timestamp: string;
  isAI?: boolean;
}
