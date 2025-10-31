const logger = require('../utils/logger');

/**
 * Middleware to check user role
 * @param {Array<string>} allowedRoles - Array of allowed roles
 * @returns {Function} Express middleware function
 */
const roleCheck = (allowedRoles = []) => {
  return (req, res, next) => {
    try {
      // Check if user is authenticated
      if (!req.user) {
        logger.warn('Role check: User not authenticated');
        return res.status(401).json({
          success: false,
          message: 'User not authenticated. Please login first.',
        });
      }

      // Get user role from token
      const userRole = req.user.role;

      // Check if allowedRoles is provided
      if (!allowedRoles || allowedRoles.length === 0) {
        logger.warn('Role check: No allowed roles specified');
        return res.status(403).json({
          success: false,
          message: 'Access denied. No allowed roles specified.',
        });
      }

      // Check if user role is in allowed roles
      if (!allowedRoles.includes(userRole)) {
        logger.warn(
          `Role check failed: User ${req.user.userId} (role: ${userRole}) attempted unauthorized access`
        );
        return res.status(403).json({
          success: false,
          message: `Access denied. This action requires one of these roles: ${allowedRoles.join(
            ', '
          )}. Your role: ${userRole}`,
          userRole,
          allowedRoles,
        });
      }

      logger.info(`Role check passed: User ${req.user.userId} (role: ${userRole})`);

      // User has required role, move to next middleware
      next();
    } catch (error) {
      logger.error('Role check middleware error', error);
      res.status(500).json({
        success: false,
        message: 'Error checking role',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  };
};

module.exports = roleCheck;