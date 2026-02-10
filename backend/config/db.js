const mysql = require('mysql2/promise');
require('dotenv').config();

// Create MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'menfess_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test database connection
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
};

const getRoomMessages = async (roomId) => {
  const [rows] = await pool.query(
    'SELECT id, user_id as userId, content, timestamp, session_id as roomId FROM messages WHERE session_id = ? ORDER BY timestamp DESC LIMIT 50',
    [roomId]
  );
  return rows.reverse();
};

const getRoomPassword = async (roomId) => {
  try {
    const [rows] = await pool.query('SELECT password_hash FROM chat_sessions WHERE session_id = ?', [roomId]);
    return rows.length > 0 ? rows[0].password_hash : null;
  } catch (error) {
    // If password_hash column doesn't exist, return null (no password protection)
    console.log('getRoomPassword error (password_hash column may not exist):', error.message);
    return null;
  }
};

module.exports = { pool, testConnection, getRoomMessages, getRoomPassword };
