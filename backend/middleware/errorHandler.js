const logger = require('../utils/logger');

/**
 * Global error handler middleware
 * Must be used as the last middleware in Express app
 */
const errorHandler = (err, req, res, next) => {
  // Set default error status and message
  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Log error
  logger.error('Error caught by global handler', err);

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    status = 400;
    const errors = Object.values(err.errors).map((error) => ({
      field: error.path,
      message: error.message,
    }));
    return res.status(status).json({
      success: false,
      message: 'Validation error',
      errors,
    });
  }

  // Handle Mongoose cast errors (invalid ObjectId)
  if (err.name === 'CastError') {
    status = 400;
    return res.status(status).json({
      success: false,
      message: `Invalid ${err.kind}: ${err.value}`,
    });
  }

  // Handle MongoDB duplicate key error
  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern)[0];
    const value = err.keyValue[field];
    return res.status(status).json({
      success: false,
      message: `A record with ${field} "${value}" already exists`,
      field,
      value,
    });
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    status = 401;
    message = 'Invalid token';
    return res.status(status).json({
      success: false,
      message,
    });
  }

  // Handle JWT expiration error
  if (err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Token has expired. Please login again.';
    return res.status(status).json({
      success: false,
      message,
      expiredAt: err.expiredAt,
    });
  }

  // Handle custom errors
  if (err.isCustom) {
    status = err.statusCode || 400;
    message = err.message;
  }

  // Handle Mongoose connection errors
  if (err.name === 'MongoServerError') {
    status = 503;
    message = 'Database connection error. Please try again later.';
  }

  // Send error response
  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && {
      error: {
        name: err.name,
        stack: err.stack,
      },
    }),
    status,
    timestamp: new Date().toISOString(),
  });
};

module.exports = errorHandler;
