const express = require('express');
const router = express.Router();
const { createPost, getAllPosts, getPostById } = require('../controllers/menfessController');
const { sanitizeMiddleware } = require('../middleware/sanitize');

/**
 * @route   POST /api/menfess
 * @desc    Submit a new anonymous confession
 * @access  Public
 */
router.post('/', sanitizeMiddleware, createPost);

/**
 * @route   GET /api/menfess
 * @desc    Get all confessions with pagination
 * @access  Public
 * @query   page - Page number (default: 1)
 * @query   limit - Items per page (default: 20)
 */
router.get('/', getAllPosts);

/**
 * @route   GET /api/menfess/:id
 * @desc    Get a single confession by ID
 * @access  Public
 */
router.get('/:id', getPostById);

module.exports = router;
