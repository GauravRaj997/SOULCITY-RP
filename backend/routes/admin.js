const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All admin routes require authentication and admin role
router.use(authMiddleware);
router.use(roleCheck(['admin']));

// Dashboard
router.get('/dashboard/stats', adminController.getDashboardStats);

// Gang management
router.get('/gangs/pending', adminController.getPendingGangs);
router.post('/gangs/:id/approve', adminController.approveGang);
router.post('/gangs/:id/reject', adminController.rejectGang);
router.post('/gangs/:id/deactivate', adminController.deactivateGang);
router.post('/gangs/:id/reactivate', adminController.reactivateGang);
router.get('/gangs/stats', adminController.getGangStats);

// User management
router.get('/users', adminController.getAllUsers);
router.put('/users/:id/role', adminController.updateUserRole);
router.delete('/users/:id', adminController.deleteUser);

// Department management
router.get('/departments', adminController.getAllDepartments);

module.exports = router;