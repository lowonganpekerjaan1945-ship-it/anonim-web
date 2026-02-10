-- ==========================================
-- Migration: Add Password to Chat Sessions
-- ==========================================

USE menfess_db;

ALTER TABLE chat_sessions
ADD COLUMN password_hash VARCHAR(255) NULL;

SELECT 'Chat sessions table updated successfully!' AS message;
