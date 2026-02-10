const { pool } = require('../config/db');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs'); // Added bcrypt

// Create a new chat session
const createSession = async (req, res) => {
    try {
        const sessionId = uuidv4();
        const createdAt = new Date();

        const query = `
      INSERT INTO chat_sessions (session_id, created_at)
      VALUES (?, ?)
    `;

        await pool.execute(query, [sessionId, createdAt]);

        res.status(201).json({
            success: true,
            message: 'Chat session created',
            data: {
                sessionId,
                createdAt
            }
        });
    } catch (error) {
        console.error('Error creating session:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create chat session',
            error: error.message
        });
    }
};

// Get all active chat sessions
const getAllSessions = async (req, res) => {
    try {
        const query = `
      SELECT session_id, created_at
      FROM chat_sessions
      ORDER BY created_at DESC
      LIMIT 50
    `;

        const [sessions] = await pool.execute(query);

        res.status(200).json({
            success: true,
            data: sessions
        });
    } catch (error) {
        console.error('Error fetching sessions:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch chat sessions',
            error: error.message
        });
    }
};

// Get messages for a specific session
const getSessionMessages = async (req, res) => {
    try {
        const { sessionId } = req.params;

        const query = `
      SELECT id, session_id, content, timestamp
      FROM messages
      WHERE session_id = ?
      ORDER BY timestamp ASC
      LIMIT 100
    `;

        const [messages] = await pool.execute(query, [sessionId]);

        res.status(200).json({
            success: true,
            data: messages
        });
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch messages',
            error: error.message
        });
    }
};

// Save a message to database (used by Socket.IO)
const saveMessage = async (sessionId, content, userId) => {
    try {
        const id = uuidv4();
        const timestamp = new Date();

        const query = `
      INSERT INTO messages (id, session_id, user_id, content, timestamp)
      VALUES (?, ?, ?, ?, ?)
    `;

        await pool.execute(query, [id, sessionId, userId, content, timestamp]);

        return {
            id,
            sessionId,
            userId,
            content,
            timestamp
        };
    } catch (error) {
        console.error('Error saving message:', error);
        throw error;
    }
};

// Create session in database (used by Socket.IO)
const createSessionInDb = async (sessionId, password = null) => {
    try {
        let passwordHash = null;

        if (password && password.trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            passwordHash = await bcrypt.hash(password, salt);
        }

        // Try with password_hash column first, fallback to without if column doesn't exist
        try {
            const query = 'INSERT IGNORE INTO chat_sessions (session_id, created_at, password_hash) VALUES (?, NOW(), ?)';
            await pool.execute(query, [sessionId, passwordHash]);
        } catch (columnError) {
            // If password_hash column doesn't exist, insert without it
            console.log('password_hash column may not exist, inserting without it:', columnError.message);
            const fallbackQuery = 'INSERT IGNORE INTO chat_sessions (session_id, created_at) VALUES (?, NOW())';
            await pool.execute(fallbackQuery, [sessionId]);
        }

        return sessionId;
    } catch (error) {
        console.error('Error creating session in DB:', error);
        throw error;
    }
};

module.exports = {
    createSession,
    getAllSessions,
    getSessionMessages,
    saveMessage,
    createSessionInDb
};
