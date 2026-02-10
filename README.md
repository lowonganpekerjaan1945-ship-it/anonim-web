# 🎭 Menfess - Anonymous Confession Platform

A modern, real-time anonymous confession platform with WebSocket-powered chat. Built with Express.js, Socket.IO, MySQL, and React.

![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![React](https://img.shields.io/badge/React-18-blue)
![MySQL](https://img.shields.io/badge/MySQL-8.0+-orange)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-cyan)

## ✨ Features

- 🎭 **100% Anonymous** - No registration required, share freely
- 💬 **Real-time Chat** - WebSocket-powered instant messaging
- 🔒 **Content Filtering** - Built-in profanity filter for safe community
- 🌙 **Premium Dark Theme** - Glassmorphism UI with smooth animations
- 📱 **Responsive Design** - Works on all devices

## 📁 Project Structure

```
anonymous chat/
├── backend/
│   ├── config/
│   │   └── db.js              # MySQL connection pool
│   ├── controllers/
│   │   ├── chatController.js  # Chat logic
│   │   └── menfessController.js # Confession logic
│   ├── middleware/
│   │   └── sanitize.js        # Input sanitization
│   ├── migrations/
│   │   ├── 001_create_tables.sql  # Schema
│   │   └── sample_queries.sql     # Example queries
│   ├── routes/
│   │   ├── chat.js            # Chat endpoints
│   │   └── menfess.js         # Confession endpoints
│   ├── .env                   # Environment config
│   ├── .env.example           # Config template
│   ├── package.json
│   └── server.js              # Entry point
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ChatRoom.jsx   # Real-time chat
    │   │   ├── MenfessFeed.jsx # Confession list
    │   │   └── MenfessForm.jsx # Submit form
    │   ├── App.jsx            # Main app
    │   ├── index.css          # Styles
    │   └── main.jsx           # Entry point
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    └── vite.config.js
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- MySQL (via Laragon or standalone)
- npm or yarn

### 1. Database Setup (Laragon MySQL)

1. Start Laragon and ensure MySQL is running
2. Open HeidiSQL or phpMyAdmin
3. Execute the migration script:

```sql
-- Run this in your MySQL client
SOURCE C:/Users/Farel&Ficky/Documents/anonymous chat/backend/migrations/001_create_tables.sql;
```

Or copy-paste the contents of `001_create_tables.sql` into your MySQL client.

### 2. Backend Setup

```bash
# Navigate to backend
cd "C:\Users\Farel&Ficky\Documents\anonymous chat\backend"

# Install dependencies
npm install

# Configure environment (edit .env if needed)
# Default uses Laragon MySQL (root with no password)

# Start development server
npm run dev
```

The backend runs on `http://localhost:5000`

### 3. Frontend Setup

```bash
# Open a new terminal and navigate to frontend
cd "C:\Users\Farel&Ficky\Documents\anonymous chat\frontend"

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend runs on `http://localhost:5173`

## 🔌 API Endpoints

### Confessions (Menfess)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/menfess` | Submit a confession |
| `GET` | `/api/menfess` | Get all confessions (paginated) |
| `GET` | `/api/menfess/:id` | Get a specific confession |

### Chat Sessions

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/chat/session` | Create a new chat session |
| `GET` | `/api/chat/sessions` | Get all sessions |
| `GET` | `/api/chat/messages/:sessionId` | Get messages for a session |

### WebSocket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `join_room` | Client → Server | Join a chat room |
| `leave_room` | Client → Server | Leave a chat room |
| `send_message` | Client → Server | Send a message |
| `typing` | Client → Server | Indicate typing |
| `receive_message` | Server → Client | New message received |
| `user_joined` | Server → Client | User joined room |
| `user_left` | Server → Client | User left room |

## ⚙️ Environment Variables

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MySQL Database Configuration (Laragon)
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=menfess_db

# CORS Configuration
FRONTEND_URL=http://localhost:5173
```

## 🔐 Security Features

- **Input Sanitization** - All inputs are escaped to prevent XSS
- **Content Filtering** - Bad words are automatically censored
- **CORS Protection** - Only whitelisted origins allowed
- **Validation** - Content length and format validated

## 🎨 Design System

The UI features a premium dark theme with:
- Glassmorphism effects
- Gradient accents (primary: indigo, accent: purple/pink)
- Smooth micro-animations
- Custom scrollbars
- Responsive layouts

## 📝 License

ISC License - Feel free to use this project for your own purposes.

---

Made with ❤️ for the anonymous confession community
