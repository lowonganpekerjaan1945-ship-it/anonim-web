require('dotenv').config();

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const { testConnection } = require('./config/db');
const { cleanText } = require('./middleware/sanitize');
const { saveMessage, createSessionInDb } = require('./controllers/chatController');
const { getRoomMessages, getRoomPassword } = require('./config/db');
const bcrypt = require('bcryptjs');

// Import routes
const menfessRoutes = require('./routes/menfess');
const chatRoutes = require('./routes/chat');

const app = express();
const server = http.createServer(app);

// Socket.IO setup with CORS
const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        methods: ['GET', 'POST'],
        credentials: true
    }
});

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/menfess', menfessRoutes);
app.use('/api/chat', chatRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Menfess API is running',
        timestamp: new Date().toISOString()
    });
});

// Store active users in rooms
const rooms = new Map();

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.id}`);

    // Generate anonymous user ID
    const anonymousId = `anon_${uuidv4().substring(0, 8)}`;
    socket.anonymousId = anonymousId;

    // User joins a chat room
    socket.on('join_room', async (data) => {
        console.log('join_room event received:', data);
        const { roomId, password } = data || {};

        if (!roomId) {
            console.log('No roomId provided');
            return socket.emit('error', { message: 'Room ID is required' });
        }

        try {
            // Check if room exists and has password
            const roomPasswordHash = await getRoomPassword(roomId);
            console.log('Room password hash:', roomPasswordHash ? 'exists' : 'none');

            if (roomPasswordHash) {
                if (!password) {
                    return socket.emit('error', { code: 'PASSWORD_REQUIRED', message: 'Password required' });
                }
                const isMatch = await bcrypt.compare(password, roomPasswordHash);
                if (!isMatch) {
                    return socket.emit('error', { code: 'INVALID_PASSWORD', message: 'Invalid password' });
                }
            }

            // Initialize room if doesn't exist (and create with password if provided involved)
            // Note: If room didn't exist, getRoomPassword returned null. 
            // We need to create it now.
            if (!roomPasswordHash && !rooms.has(roomId)) {
                // Check if it really splits in DB or just in memory?
                // getRoomPassword checks DB. 
                // If it returns null, it might be a new room OR a room without password.
                // We rely on createSessionInDb with INSERT IGNORE.
                if (password && password.trim() !== '') {
                    await createSessionInDb(roomId, password);
                } else {
                    await createSessionInDb(roomId, null);
                }
            }

            socket.join(roomId);

            if (!rooms.has(roomId)) {
                rooms.set(roomId, new Set());
            }

            rooms.get(roomId).add(socket.anonymousId);

            console.log(`📥 ${socket.anonymousId} joined room: ${roomId}`);

            // Load History
            const history = await getRoomMessages(roomId);
            socket.emit('load_history', history);

            // Notify room about new user
            io.to(roomId).emit('user_joined', {
                userId: socket.anonymousId,
                roomId,
                userCount: rooms.get(roomId).size,
                timestamp: new Date().toISOString()
            });

            // Send room info to the joining user
            socket.emit('room_info', {
                roomId,
                userId: socket.anonymousId,
                userCount: rooms.get(roomId).size
            });
        } catch (error) {
            console.error('Error joining room:', error);
            socket.emit('error', { message: 'Failed to join room' });
        }
    });

    // Handle chat message
    socket.on('send_message', async (data) => {
        try {
            const { roomId, message } = data;

            if (!roomId || !message) {
                return socket.emit('error', { message: 'Room ID and message are required' });
            }

            // Sanitize and filter the message
            const cleanedMessage = cleanText(message);

            if (!cleanedMessage) {
                return socket.emit('error', { message: 'Invalid message content' });
            }

            // Save message to database
            const savedMessage = await saveMessage(roomId, cleanedMessage, socket.anonymousId);

            // Broadcast message to all users in the room
            io.to(roomId).emit('receive_message', {
                id: savedMessage.id,
                userId: socket.anonymousId,
                content: cleanedMessage,
                timestamp: savedMessage.timestamp,
                roomId
            });

            console.log(`💬 Message in ${roomId}: ${cleanedMessage.substring(0, 50)}...`);
        } catch (error) {
            console.error('Error sending message:', error);
            socket.emit('error', { message: 'Failed to send message' });
        }
    });

    // User is typing indicator
    socket.on('typing', (roomId) => {
        socket.to(roomId).emit('user_typing', {
            userId: socket.anonymousId,
            roomId
        });
    });

    // User stopped typing
    socket.on('stop_typing', (roomId) => {
        socket.to(roomId).emit('user_stopped_typing', {
            userId: socket.anonymousId,
            roomId
        });
    });

    // User leaves a room
    socket.on('leave_room', (roomId) => {
        handleLeaveRoom(socket, roomId);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        console.log(`🔌 User disconnected: ${socket.anonymousId}`);

        // Remove user from all rooms
        rooms.forEach((users, roomId) => {
            if (users.has(socket.anonymousId)) {
                handleLeaveRoom(socket, roomId);
            }
        });
    });
});

// Helper function to handle leaving a room
function handleLeaveRoom(socket, roomId) {
    socket.leave(roomId);

    if (rooms.has(roomId)) {
        rooms.get(roomId).delete(socket.anonymousId);

        // Notify room about user leaving
        io.to(roomId).emit('user_left', {
            userId: socket.anonymousId,
            roomId,
            userCount: rooms.get(roomId).size,
            timestamp: new Date().toISOString()
        });

        // Clean up empty rooms
        if (rooms.get(roomId).size === 0) {
            rooms.delete(roomId);
        }
    }

    console.log(`📤 ${socket.anonymousId} left room: ${roomId}`);
}

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server Error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    // Test database connection
    await testConnection();

    server.listen(PORT, () => {
        console.log(`
🚀 Menfess Server is running!
📍 Port: ${PORT}
🌐 API: http://localhost:${PORT}/api
🔌 WebSocket: ws://localhost:${PORT}
📊 Health: http://localhost:${PORT}/api/health
    `);
    });
};

startServer();

module.exports = { app, server, io };
