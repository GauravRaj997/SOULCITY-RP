const express = require('express');
const router = express.Router();
const rankController = require('../controllers/rankController');
const authMiddleware = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

/**
 * GET /api/ranks/department/:departmentId
 * Get all ranks for a department
 * Public route
 */
router.get('/department/:departmentId', rankController.getRanksByDepartment);

/**
 * GET /api/ranks/:id/members
 * Get all members in a rank
 * Public route
 */
router.get('/:id/members', rankController.getRankMembers);

/**
 * POST /api/ranks
 * Create a new rank
 * Admin only
 */
router.post('/', authMiddleware, roleCheck(['admin']), rankController.createRank);

/**
 * PUT /api/ranks/:id
 * Update a rank
 * Admin only
 */
router.put('/:id', authMiddleware, roleCheck(['admin']), rankController.updateRank);

/**
 * DELETE /api/ranks/:id
 * Delete a rank
 * Admin only
 */
router.delete('/:id', authMiddleware, roleCheck(['admin']), rankController.deleteRank);

/**
 * POST /api/ranks/:id/members/add
 * Add a member to a rank
 * Admin only
 */
router.post('/:id/members/add', authMiddleware, roleCheck(['admin']), rankController.addMemberToRank);

/**
 * POST /api/ranks/:id/members/remove
 * Remove a member from a rank
 * Admin only
 */
router.post('/:id/members/remove', authMiddleware, roleCheck(['admin']), rankController.removeMemberFromRank);

module.exports = router;