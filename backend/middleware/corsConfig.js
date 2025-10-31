const cors = require('cors');
const logger = require('../utils/logger');

/**
 * CORS configuration middleware
 * Allows requests from whitelisted origins
 */
const corsConfig = cors({
  // Origin whitelist - only these origins can access the API
  origin: (origin, callback) => {
    // List of allowed origins
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001',
      process.env.CORS_ORIGIN || '',
    ];

    // Allow requests with no origin (like mobile apps, curl requests, postman)
    if (!origin) {
      logger.info('CORS: Request with no origin allowed');
      return callback(null, true);
    }

    // Check if origin is in whitelist
    if (allowedOrigins.includes(origin)) {
      logger.info(`CORS: Request from allowed origin: ${origin}`);
      return callback(null, true);
    }

    // Origin not allowed
    logger.warn(`CORS: Request from blocked origin: ${origin}`);
    return callback(new Error('CORS policy: Origin not allowed'));
  },

  // Allow credentials (cookies, authorization headers)
  credentials: true,

  // HTTP status code for successful OPTIONS requests
  optionsSuccessStatus: 200,

  // Allowed HTTP methods
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],

  // Allowed headers
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],

  // Exposed headers (accessible from frontend JavaScript)
  exposedHeaders: ['X-Total-Count', 'X-Total-Pages', 'X-Current-Page'],

  // Maximum age of CORS preflight response in seconds (24 hours)
  maxAge: 86400,
});

module.exports = corsConfig;