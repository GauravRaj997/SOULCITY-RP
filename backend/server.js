require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');

const connectDB = require('./config/db');
const corsConfig = require('./middleware/corsConfig');
const securityHeaders = require('./middleware/securityHeaders');
const { generalLimiter, authLimiter, adminLimiter } = require('./middleware/rateLimiter');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const authMiddleware = require('./middleware/auth');
const roleCheck = require('./middleware/roleCheck');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const gangRoutes = require('./routes/gangs');
const departmentRoutes = require('./routes/departments');
const rankRoutes = require('./routes/ranks');
const adminRoutes = require('./routes/admin');
const memberRoutes = require('./routes/members');

const logger = require('./utils/logger');

const app = express();

// Connect to Database
connectDB();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, process.env.UPLOAD_DIR || 'uploads/logos');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  logger.info(`Created uploads directory: ${uploadsDir}`);
}

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Security Middleware
app.use(securityHeaders);
app.use(corsConfig);
app.use(generalLimiter);

// Body Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Request Logger
app.use(requestLogger);

// ===== PUBLIC ROUTES =====

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running ✅',
    status: 'online',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    uptime: process.uptime(),
  });
});

app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Soul City RP API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      gangs: '/api/gangs',
      departments: '/api/departments',
      ranks: '/api/ranks',
      admin: '/api/admin',
    },
  });
});

// ===== ROUTE REGISTRATION =====

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/gangs', gangRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/ranks', rankRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/admin', authMiddleware, roleCheck(['admin']), adminLimiter, adminRoutes);

// ===== 404 HANDLER =====

app.use((req, res) => {
  logger.warn(`404 Not Found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl,
    method: req.method,
    timestamp: new Date().toISOString(),
  });
});

// ===== ERROR HANDLER (MUST BE LAST) =====

app.use(errorHandler);

// ===== START SERVER =====

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

const server = app.listen(PORT, () => {
  logger.info(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║          🚀 SOUL CITY RP SERVER STARTED 🚀                 ║
║                                                            ║
║  Server Information:                                       ║
║  ├─ 📍 Port: ${PORT}                                            ║
║  ├─ 🌍 Environment: ${NODE_ENV}                                ║
║  ├─ 📅 Time: ${new Date().toLocaleString()}               ║
║  ├─ 🔗 Base URL: http://localhost:${PORT}/api              ║
║  ├─ 📊 Health: http://localhost:${PORT}/api/health         ║
║  └─ ✅ Ready to accept connections                          ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
  `);
});

// ===== GRACEFUL SHUTDOWN =====

process.on('SIGTERM', () => {
  logger.warn('SIGTERM received: closing server');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.warn('SIGINT received: closing server');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

module.exports = app;