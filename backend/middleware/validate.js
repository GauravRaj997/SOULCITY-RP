const { body, validationResult } = require('express-validator');
const logger = require('../utils/logger');

/**
 * Validation rules for user signup
 */
const validateSignup = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),

  body('email')
    .toLowerCase()
    .isEmail()
    .withMessage('Please provide a valid email address'),

  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),

  body('confirmPassword')
    .notEmpty()
    .withMessage('Confirm password is required'),
];

/**
 * Validation rules for user login
 */
const validateLogin = [
  body('email')
    .toLowerCase()
    .isEmail()
    .withMessage('Please provide a valid email address'),

  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

/**
 * Validation rules for gang creation
 */
const validateGangCreation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Gang name must be between 2 and 50 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('logoUrl')
    .trim()
    .isURL()
    .withMessage('Please provide a valid logo URL'),
];

/**
 * Validation rules for profile update
 */
const validateProfileUpdate = [
  body('username')
    .optional()
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),

  body('youtubeLink')
    .optional()
    .trim()
    .matches(
      /^(https?:\/\/)?(www\.)?youtube\.com\/watch\?v=|youtu\.be\//
    )
    .withMessage('Please provide a valid YouTube URL'),

  body('avatarUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Please provide a valid image URL'),
];

/**
 * Validation rules for password change
 */
const validatePasswordChange = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),

  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),

  body('confirmPassword')
    .notEmpty()
    .withMessage('Confirm password is required'),
];

/**
 * Middleware to handle validation errors
 * Must be used after validation rules
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    logger.warn(`Validation errors: ${JSON.stringify(errors.array())}`);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((error) => ({
        field: error.param,
        message: error.msg,
        value: error.value,
      })),
    });
  }

  // No errors, move to next middleware
  next();
};

module.exports = {
  validateSignup,
  validateLogin,
  validateGangCreation,
  validateProfileUpdate,
  validatePasswordChange,
  handleValidationErrors,
};