-- ==========================================
-- Menfess Platform Database Schema
-- MySQL Migration Script
-- Run this in Laragon's MySQL (HeidiSQL or phpMyAdmin)
-- ==========================================

-- Create database
CREATE DATABASE IF NOT EXISTS menfess_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE menfess_db;

-- ==========================================
-- Table: posts
-- Stores anonymous confessions (menfess)
-- ==========================================
CREATE TABLE IF NOT EXISTS posts (
    id CHAR(36) PRIMARY KEY,
    content TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- Table: chat_sessions
-- Stores chat room/session metadata
-- ==========================================
CREATE TABLE IF NOT EXISTS chat_sessions (
    session_id CHAR(36) PRIMARY KEY,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- Table: messages
-- Stores real-time chat messages
-- ==========================================
CREATE TABLE IF NOT EXISTS messages (
    id CHAR(36) PRIMARY KEY,
    session_id CHAR(36) NOT NULL,
    user_id VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_session_id (session_id),
    INDEX idx_timestamp (timestamp),
    FOREIGN KEY (session_id) REFERENCES chat_sessions(session_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- Success Message
-- ==========================================
SELECT 'Database schema created successfully!' AS message;
