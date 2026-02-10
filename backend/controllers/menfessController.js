const { pool } = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// Create a new confession post
const createPost = async (req, res) => {
    try {
        const { content } = req.body;
        const id = uuidv4();
        const timestamp = new Date();

        const query = `
      INSERT INTO posts (id, content, timestamp)
      VALUES (?, ?, ?)
    `;

        await pool.execute(query, [id, content, timestamp]);

        res.status(201).json({
            success: true,
            message: 'Confession posted successfully',
            data: {
                id,
                content,
                timestamp
            }
        });
    } catch (error) {
        console.error('Error creating post:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create confession',
            error: error.message
        });
    }
};

// Get all confession posts
const getAllPosts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        const query = `
      SELECT id, content, timestamp
      FROM posts
      ORDER BY timestamp DESC
      LIMIT ? OFFSET ?
    `;

        const countQuery = `SELECT COUNT(*) as total FROM posts`;

        const [posts] = await pool.execute(query, [limit.toString(), offset.toString()]);
        const [[{ total }]] = await pool.execute(countQuery);

        res.status(200).json({
            success: true,
            data: posts,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalPosts: total,
                limit
            }
        });
    } catch (error) {
        console.error('Error fetching posts:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch confessions',
            error: error.message
        });
    }
};

// Get a single post by ID
const getPostById = async (req, res) => {
    try {
        const { id } = req.params;

        const query = `
      SELECT id, content, timestamp
      FROM posts
      WHERE id = ?
    `;

        const [posts] = await pool.execute(query, [id]);

        if (posts.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Confession not found'
            });
        }

        res.status(200).json({
            success: true,
            data: posts[0]
        });
    } catch (error) {
        console.error('Error fetching post:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch confession',
            error: error.message
        });
    }
};

module.exports = {
    createPost,
    getAllPosts,
    getPostById
};
