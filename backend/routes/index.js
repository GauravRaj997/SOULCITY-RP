const express = require('express');
const authRoutes = require('./auth');
const userRoutes = require('./users');
const gangRoutes = require('./gangs');
const departmentRoutes = require('./departments');
const rankRoutes = require('./ranks');
const adminRoutes = require('./admin');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/gangs', gangRoutes);
router.use('/departments', departmentRoutes);
router.use('/ranks', rankRoutes);
router.use('/admin', adminRoutes);

module.exports = router;