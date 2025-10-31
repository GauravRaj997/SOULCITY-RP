require('dotenv').config();

module.exports = {
  mongodb: process.env.MONGODB_URI || 'mongodb://localhost:27017/soul-city-rp',
  port: process.env.PORT || 5000,
  jwtSecret: process.env.JWT_SECRET || 'your_secret_key',
  jwtExpire: process.env.JWT_EXPIRE || '7d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  nodeEnv: process.env.NODE_ENV || 'development',
  maxFileSize: process.env.MAX_FILE_SIZE || 5242880,
  uploadDir: process.env.UPLOAD_DIR || 'uploads/logos',
};