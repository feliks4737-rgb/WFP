# Services App - Complete Setup Guide

Полнофункциональное кроссплатформенное приложение для заказа услуг с поддержкой iOS, Android, веб-админки, AI-чатом и интеграцией с Яндекс Картами.

## 📱 Проект содержит:

### 1. **Mobile App** (React Native)
- Приложение для iOS и Android
- Каталог услуг с поиском
- Корзина для заказов
- Оформление заказов с адресом, временем и способом оплаты
- Интеграция с Яндекс Картами для выбора адреса
- Чат поддержки с живым оператором
- AI-чат консультант
- История заказов
- Профиль пользователя

### 2. **Backend API** (Node.js/Express)
- Express.js сервер
- MongoDB база данных
- JWT аутентификация
- REST API endpoints
- Socket.io для реал-тайм чатов
- Управление услугами, заказами, чатами

### 3. **Admin Dashboard** (React Web)
- Веб-панель администратора
- Управление каталогом услуг
- Просмотр и управление заказами
- Навигация заказов на Яндекс Картах
- Чат с клиентами
- Аналитика и статистика

### 4. **Shared** (Utilities)
- Общие типы и интерфейсы
- Константы приложения
- Утилиты форматирования

## 🚀 Быстрый старт

### Требования:
- Node.js >= 16.0.0
- Yarn >= 1.22.0
- MongoDB (локально или облако)
- Xcode (для iOS разработки)
- Android Studio (для Android разработки)

### Установка зависимостей:

```bash
# В корневой папке
yarn setup

# Или вручную для каждого пакета:
cd mobile && yarn install
cd ../backend && yarn install
cd ../admin && yarn install
```

### Конфигурация

1. **Backend** - Скопируйте и отредактируйте `.env` файл:
   ```bash
   cp backend/.env.example backend/.env
   ```
   
   Отредактируйте значения:
   ```env
   MONGO_URI=mongodb://localhost:27017/services-app
   JWT_SECRET=your-secret-key
   STRIPE_SECRET_KEY=sk_test_...
   OPENAI_API_KEY=sk_...
   ```

2. **Мобильное приложение** - Перейдите в `mobile/src/api/client.js` и установите правильный BASE_URL:
   ```javascript
   const API_BASE_URL = 'http://localhost:3000/api';
   ```

3. **Admin Dashboard** - Создайте `.env` файл в папке `admin`:
   ```env
   REACT_APP_API_URL=http://localhost:3000/api
   ```

## 📦 Запуск приложения

### Вариант 1: Все в одном терминале

```bash
# Terminal 1 - Backend
yarn dev:backend

# Terminal 2 - Admin Dashboard
yarn dev:admin

# Terminal 3 - Mobile App
yarn start:mobile

# Для iOS
cd mobile && yarn ios

# Для Android
cd mobile && yarn android
```

### Вариант 2: Раздельно

```bash
# Backend
cd backend && yarn dev

# Admin
cd admin && yarn start

# Mobile
cd mobile && yarn start
```

## 🔐 Аутентификация

### Создание admin пользователя

```bash
# Используйте MongoDB интерфейс или API:
POST /api/auth/register
{
  "name": "Admin",
  "email": "admin@example.com",
  "password": "admin123",
  "phone": "+7999999999"
}
```

Тогда обновите role в БД на `admin`.

## 🛠️ Структура проекта

```
WFP/
├── mobile/                 # React Native приложение
│   ├── src/
│   │   ├── screens/       # Экраны приложения
│   │   ├── components/    # Компоненты
│   │   ├── redux/         # Redux хранилище
│   │   ├── api/           # API клиенты
│   │   └── utils/         # Утилиты
│   └── package.json
│
├── backend/                # Express.js API сервер
│   ├── src/
│   │   ├── models/        # MongoDB модели
│   │   ├── routes/        # API маршруты
│   │   ├── controllers/   # Бизнес логика
│   │   └── middleware/    # Middleware
│   ├── package.json
│   └── .env.example
│
├── admin/                  # React веб-панель
│   ├── src/
│   │   ├── pages/         # Страницы
│   │   ├── components/    # Компоненты
│   │   ├── api/           # API клиент
│   │   └── App.jsx
│   └── package.json
│
├── shared/                 # Общие типы и утилиты
│   ├── types.ts
│   ├── constants.ts
│   └── utils.ts
│
└── package.json           # Root package.json
```

## 🌐 API Endpoints

### Auth
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход
- `POST /api/auth/logout` - Выход

### Услуги
- `GET /api/services` - Список услуг
- `GET /api/services/:id` - Деталь услуги
- `GET /api/services/search` - Поиск
- `POST /api/services/admin` - Создать (админ)
- `PUT /api/services/:id` - Обновить (админ)
- `DELETE /api/services/:id` - Удалить (админ)

### Заказы
- `GET /api/orders` - Мои заказы
- `POST /api/orders` - Создать заказ
- `PUT /api/orders/:id` - Обновить
- `POST /api/orders/:id/cancel` - Отменить
- `GET /api/admin/orders` - Все заказы (админ)

### Чаты
- `GET /api/chats` - Список чатов
- `POST /api/chats` - Создать чат
- `POST /api/chats/:chatId/messages` - Отправить сообщение
- `GET /api/chats/:chatId/messages` - История сообщений
- `GET /api/admin/chats` - Все чаты (админ)

## 🔗 Интеграции

### Яндекс Карты
- Выбор адреса доставки на карте
- Просмотр маршрутов заказов
- Интеграция через `react-native-maps` для мобиля
- Ссылки на Яндекс Карты для админа

### Stripe (готово к интеграции)
- Обработка платежей карточкой
- Требуется получить API ключи и добавить в `.env`

### OpenAI (готово к интеграции)
- AI-чат консультант
- Требуется OpenAI API ключ

## 📱 Особенности мобильного приложения

### Клиента:
- ✅ Регистрация и вход
- ✅ Просмотр каталога услуг
- ✅ Поиск по услугам
- ✅ Добавление в корзину
- ✅ Оформление заказа
- ✅ Выбор адреса на карте
- ✅ Живой чат с поддержкой
- ✅ AI-консультант
- ✅ История заказов
- ✅ Профиль

### Admin:
- ✅ Dashboard с статистикой
- ✅ Управление услугами (CRUD)
- ✅ Просмотр заказов
- ✅ Быстрые действия с заказами
- ✅ Просмотр адресов на Яндекс Картах
- ✅ Чат с клиентами
- ✅ Переделка статуса заказов

## 🎨 Дизайн

- Material Design для админки
- Native нативный дизайн для мобильной части
-색план: Основной синий (#2196F3), Оранжевый (#FF9800), Зелёный (#4CAF50)

## 🔒 Безопасность

- JWT токены для аутентификации
- Пароли хэшируются с bcryptjs
- Роли пользователей (клиент/админ)
- CORS защита
- Валидация данных

## 📝 Переменные окружения

### Backend (.env)
```env
MONGO_URI=mongodb://localhost:27017/services-app
PORT=3000
NODE_ENV=development
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
STRIPE_SECRET_KEY=sk_test_
OPENAI_API_KEY=sk_
CORS_ORIGIN=http://localhost:3000
```

### Admin
```env
REACT_APP_API_URL=http://localhost:3000/api
```

## 🐛 Troubleshooting

### MongoDB не подключается
```bash
# Запустите MongoDB локально (macOS с brew)
brew services start mongodb-community

# Или используйте облако MongoDB Atlas
# Обновите MONGO_URI в .env
```

### Портконфликт
```bash
# Измените PORT в backend/.env
PORT=3001
```

### Mobile app не подключается к API
- Проверьте URL в `mobile/src/api/client.js`
- Убедитесь, что backend запущен на правильном порту
- На физическом устройстве используйте IP адрес вместо localhost

## 🚀 Развертывание

### Backend (Heroku)
```bash
git push heroku main
```

### Admin (Vercel)
```bash
vercel
```

### Mobile (App Store / Google Play)
Используйте Expo или собирайте self-signed apps

## 📞 Поддержка

Для вопросов и проблем создавайте issues в репозитории.

## 📄 Лицензия

MIT License
