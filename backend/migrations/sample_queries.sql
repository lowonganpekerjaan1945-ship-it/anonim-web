-- ==========================================
-- Sample Queries for Menfess Platform
-- Use these as reference for database operations
-- ==========================================

USE menfess_db;

-- ==========================================
-- POSTS (Confessions)
-- ==========================================

-- Insert a new confession
INSERT INTO posts (id, content, timestamp)
VALUES (
    UUID(),
    'This is my anonymous confession. I finally feel free to share this!',
    NOW()
);

-- Insert multiple confessions
INSERT INTO posts (id, content, timestamp) VALUES
(UUID(), 'I have a secret crush on someone in my class...', NOW()),
(UUID(), 'Sometimes I pretend to be busy just to avoid socializing.', NOW()),
(UUID(), 'I actually enjoy studying late at night when everyone is asleep.', NOW());

-- Get all confessions (newest first)
SELECT id, content, timestamp
FROM posts
ORDER BY timestamp DESC;

-- Get confessions with pagination (page 1, 10 items per page)
SELECT id, content, timestamp
FROM posts
ORDER BY timestamp DESC
LIMIT 10 OFFSET 0;

-- Get confessions from today
SELECT id, content, timestamp
FROM posts
WHERE DATE(timestamp) = CURDATE()
ORDER BY timestamp DESC;

-- Count total confessions
SELECT COUNT(*) AS total_confessions FROM posts;

-- Search confessions by keyword
SELECT id, content, timestamp
FROM posts
WHERE content LIKE '%secret%'
ORDER BY timestamp DESC;

-- ==========================================
-- CHAT SESSIONS
-- ==========================================

-- Create a new chat session
INSERT INTO chat_sessions (session_id, created_at)
VALUES (UUID(), NOW());

-- Get all active sessions
SELECT session_id, created_at
FROM chat_sessions
ORDER BY created_at DESC;

-- Get sessions created in the last 24 hours
SELECT session_id, created_at
FROM chat_sessions
WHERE created_at >= NOW() - INTERVAL 24 HOUR
ORDER BY created_at DESC;

-- ==========================================
-- MESSAGES
-- ==========================================

-- Insert a chat message
INSERT INTO messages (id, session_id, user_id, content, timestamp)
VALUES (
    UUID(),
    'your-session-uuid-here',
    'anon_abc123',
    'Hello everyone! This is an anonymous message.',
    NOW()
);

-- Get messages for a specific session
SELECT id, session_id, user_id, content, timestamp
FROM messages
WHERE session_id = 'your-session-uuid-here'
ORDER BY timestamp ASC;

-- Get latest 50 messages in a session
SELECT id, session_id, user_id, content, timestamp
FROM messages
WHERE session_id = 'your-session-uuid-here'
ORDER BY timestamp DESC
LIMIT 50;

-- Count messages per session
SELECT 
    session_id,
    COUNT(*) AS message_count
FROM messages
GROUP BY session_id
ORDER BY message_count DESC;

-- Get all messages from a specific user
SELECT id, session_id, content, timestamp
FROM messages
WHERE user_id = 'anon_abc123'
ORDER BY timestamp DESC;

-- ==========================================
-- ANALYTICS QUERIES
-- ==========================================

-- Daily confession count for the last 7 days
SELECT 
    DATE(timestamp) AS date,
    COUNT(*) AS confession_count
FROM posts
WHERE timestamp >= NOW() - INTERVAL 7 DAY
GROUP BY DATE(timestamp)
ORDER BY date DESC;

-- Most active chat sessions
SELECT 
    cs.session_id,
    cs.created_at,
    COUNT(m.id) AS message_count
FROM chat_sessions cs
LEFT JOIN messages m ON cs.session_id = m.session_id
GROUP BY cs.session_id, cs.created_at
ORDER BY message_count DESC
LIMIT 10;

-- ==========================================
-- CLEANUP QUERIES (Use with caution!)
-- ==========================================

-- Delete old messages (older than 30 days)
-- DELETE FROM messages WHERE timestamp < NOW() - INTERVAL 30 DAY;

-- Delete empty sessions (no messages)
-- DELETE FROM chat_sessions 
-- WHERE session_id NOT IN (SELECT DISTINCT session_id FROM messages);

-- Delete all data (DANGER!)
-- TRUNCATE TABLE messages;
-- TRUNCATE TABLE chat_sessions;
-- TRUNCATE TABLE posts;
