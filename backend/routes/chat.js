const express = require('express');
const router = express.Router();
const { createSession, getAllSessions, getSessionMessages } = require('../controllers/chatController');

/**
 * @route   POST /api/chat/session
 * @desc    Create a new chat session
 * @access  Public
 */
router.post('/session', createSession);

/**
 * @route   GET /api/chat/sessions
 * @desc    Get all active chat sessions
 * @access  Public
 */
router.get('/sessions', getAllSessions);

/**
 * @route   GET /api/chat/messages/:sessionId
 * @desc    Get messages for a specific chat session
 * @access  Public
 */
router.get('/messages/:sessionId', getSessionMessages);

module.exports = router;
