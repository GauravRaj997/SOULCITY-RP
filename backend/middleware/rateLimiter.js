const rateLimit = require('express-rate-limit');
const logger = require('../utils/logger');

/**
 * General rate limiter for all API routes
 * 100 requests per 15 minutes per IP
 */
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true, // Return rate limit info in RateLimit-* headers
  legacyHeaders: false, // Disable X-RateLimit-* headers
  skip: (req) => {
    // Skip rate limiting for health check
    return req.path === '/api/health';
  },
  handler: (req, res) => {
    logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      success: false,
      message: 'Too many requests. Please try again later.',
    });
  },
});

/**
 * Strict rate limiter for auth routes
 * 5 requests per 15 minutes per IP
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: 'Too many login/signup attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for logout
    return req.path.includes('/logout');
  },
  handler: (req, res) => {
    logger.warn(`Auth rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      success: false,
      message: 'Too many attempts. Please try again after 15 minutes.',
    });
  },
});

/**
 * Strict rate limiter for admin routes
 * 20 requests per 15 minutes per user
 */
const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each user to 20 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Use user ID as key instead of IP
    return req.user?.userId || req.ip;
  },
  handler: (req, res) => {
    logger.warn(`Admin rate limit exceeded for user: ${req.user?.userId}`);
    res.status(429).json({
      success: false,
      message: 'Too many admin requests. Please try again later.',
    });
  },
});

module.exports = {
  generalLimiter,
  authLimiter,
  adminLimiter,
};