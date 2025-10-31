const logger = require('../utils/logger');

/**
 * Middleware to log all incoming requests
 */
const requestLogger = (req, res, next) => {
  // Store start time
  const startTime = Date.now();

  // Get request details
  const method = req.method;
  const path = req.path;
  const ip = req.ip || req.connection.remoteAddress;
  const userAgent = req.headers['user-agent'];
  const userId = req.user?.userId || 'anonymous';

  // Create log message
  const logMessage = `[${new Date().toISOString()}] ${method} ${path} - IP: ${ip} - User: ${userId}`;

  // Log request
  logger.info(logMessage);

  // Intercept response end to log response time and status
  const originalEnd = res.end;
  res.end = function (...args) {
    // Calculate response time
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;

    // Determine if response is success or error
    const status = statusCode < 400 ? '✅' : '❌';

    // Log response
    logger.info(`${status} Response: ${method} ${path} - Status: ${statusCode} - Duration: ${duration}ms`);

    // Call original end method
    originalEnd.apply(res, args);
  };

  // Move to next middleware
  next();
};

module.exports = requestLogger;