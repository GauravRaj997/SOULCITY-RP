const { verifyToken } = require('../config/jwt');
const logger = require('../utils/logger');

/**
 * Middleware to verify JWT token and authenticate user
 * Requires token in Authorization header: Bearer {token}
 * Sets req.user with decoded token data
 */
const authMiddleware = (req, res, next) => {
  try {
    // Get authorization header
    const authHeader = req.headers.authorization;

    // Check if authorization header exists
    if (!authHeader) {
      logger.warn('Authorization header missing');
      return res.status(401).json({
        success: false,
        message: 'Authorization header is missing. Please provide a token.',
      });
    }

    // Split authorization header into parts
    const parts = authHeader.split(' ');

    // Check if authorization header has correct format
    if (parts.length !== 2) {
      logger.warn('Invalid authorization header format');
      return res.status(401).json({
        success: false,
        message: 'Invalid authorization header format. Use: Bearer {token}',
      });
    }

    // Extract scheme and token
    const [scheme, token] = parts;

    // Check if scheme is Bearer
    if (scheme !== 'Bearer') {
      logger.warn('Invalid authorization scheme');
      return res.status(401).json({
        success: false,
        message: 'Invalid authorization scheme. Use Bearer token.',
      });
    }

    // Verify token
    const decoded = verifyToken(token);

    // Check if token is valid
    if (!decoded) {
      logger.warn('Invalid or expired token');
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token. Please login again.',
      });
    }

    // Attach decoded token data to request object
    req.user = decoded;
    req.token = token;

    logger.info(`User authenticated: ${decoded.userId}`);

    // Move to next middleware
    next();
  } catch (error) {
    logger.error('Authentication middleware error', error);
    res.status(401).json({
      success: false,
      message: 'Authentication failed. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

module.exports = authMiddleware;