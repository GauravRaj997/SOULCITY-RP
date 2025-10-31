const helmet = require('helmet');
const logger = require('../utils/logger');

/**
 * Security headers middleware using Helmet
 * Sets various HTTP headers for security
 */
const securityHeaders = helmet({
  // Content Security Policy
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
  // Prevent MIME type sniffing
  noSniff: true,
  // Enable XSS filtering
  xssFilter: true,
  // Prevent clickjacking
  frameguard: {
    action: 'deny',
  },
  // Hide X-Powered-By header
  hidePoweredBy: true,
  // Strict Transport Security
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true,
  },
  // Referrer Policy
  referrerPolicy: {
    policy: 'strict-origin-when-cross-origin',
  },
});

module.exports = securityHeaders;