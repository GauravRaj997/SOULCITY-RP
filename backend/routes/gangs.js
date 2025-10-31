const express = require('express');
const router = express.Router();
const gangController = require('../controllers/gangController');
const authMiddleware = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// Public routes
router.get('/', gangController.getAllGangs);
router.get('/:id', gangController.getGangById);

// Protected routes
router.post('/', authMiddleware, gangController.createGang);
router.put('/:id', authMiddleware, gangController.updateGang);
router.delete('/:id', authMiddleware, roleCheck(['admin']), gangController.deleteGang);

// Member management
router.post('/:id/members/add', authMiddleware, gangController.addMemberToGang);
router.post('/:id/members/remove', authMiddleware, gangController.removeMemberFromGang);
router.get('/:id/members', authMiddleware, gangController.getGangMembers);

// Admin routes
router.post('/:id/approve', authMiddleware, roleCheck(['admin']), gangController.approvGang);
router.post('/:id/reject', authMiddleware, roleCheck(['admin']), gangController.rejectGang);

module.exports = router;