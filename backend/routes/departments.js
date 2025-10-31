const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const authMiddleware = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

/**
 * GET /api/departments
 * Get all departments
 * Public route
 */
router.get('/', departmentController.getAllDepartments);

/**
 * GET /api/departments/:id
 * Get department by ID with ranks
 * Public route
 */
router.get('/:id', departmentController.getDepartmentById);

/**
 * GET /api/departments/:id/ranks
 * Get all ranks for a department
 * Public route
 */
router.get('/:id/ranks', departmentController.getDepartmentRanks);

/**
 * GET /api/departments/:id/members
 * Get all members of a department
 * Public route
 */
router.get('/:id/members', departmentController.getDepartmentMembers);

/**
 * POST /api/departments
 * Create a new department
 * Admin only
 */
router.post('/', authMiddleware, roleCheck(['admin']), departmentController.createDepartment);

/**
 * PUT /api/departments/:id
 * Update a department
 * Admin only
 */
router.put('/:id', authMiddleware, roleCheck(['admin']), departmentController.updateDepartment);

module.exports = router;