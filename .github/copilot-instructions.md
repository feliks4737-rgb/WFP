# Services App - Multi-Platform Development Guide

This is a monorepo containing:
- **Mobile App**: React Native for iOS/Android
- **Backend**: Node.js/Express API
- **Admin Dashboard**: React web application
- **Shared**: Common utilities and types

## Getting Started

### Prerequisites
- Node.js >= 16.0.0
- Yarn >= 1.22.0
- iOS: Xcode
- Android: Android Studio & SDK

### Installation
```bash
yarn setup
```

### Development
```bash
# Terminal 1: Start backend
yarn dev:backend

# Terminal 2: Start admin panel
yarn dev:admin

# Terminal 3: Start mobile app
yarn start:mobile
```

## Project Structure
- `/mobile` - React Native application
- `/backend` - Express API server
- `/admin` - React admin dashboard
- `/shared` - Shared types and utilities
- `/docs` - Documentation

## Tech Stack
- **Mobile**: React Native, Redux Toolkit, React Navigation
- **Backend**: Express.js, MongoDB, JWT
- **Admin**: React, Material-UI, Redux
- **Payment**: Stripe integration
- **Chat**: Socket.io for real-time communication
- **AI**: OpenAI API integration
- **Maps**: Yandex Maps API
