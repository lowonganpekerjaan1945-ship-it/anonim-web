const Filter = require('bad-words');
const { body, validationResult } = require('express-validator');

// Initialize bad-words filter with custom words
const filter = new Filter();

// Add custom blocked words (Indonesian profanity examples)
const customBadWords = ['anjing', 'bangsat', 'kontol', 'memek', 'babi', 'tolol', 'goblok'];
filter.addWords(...customBadWords);

// Sanitize and validate input middleware
const sanitizeInput = [
    // Validate content field
    body('content')
        .trim()
        .notEmpty()
        .withMessage('Content cannot be empty')
        .isLength({ min: 1, max: 5000 })
        .withMessage('Content must be between 1 and 5000 characters')
        .escape(), // Escape HTML entities
];

// Check for validation errors
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            errors: errors.array()
        });
    }
    next();
};

// Filter bad words from content
const filterBadWords = (req, res, next) => {
    if (req.body.content) {
        req.body.content = filter.clean(req.body.content);
    }
    next();
};

// Combined middleware for sanitization
const sanitizeMiddleware = [...sanitizeInput, validate, filterBadWords];

// Function to clean text (for socket messages)
const cleanText = (text) => {
    if (!text || typeof text !== 'string') return '';
    return filter.clean(text.trim().substring(0, 5000));
};

module.exports = {
    sanitizeMiddleware,
    cleanText,
    filter
};
