const express = require('express');
const router = express.Router();
const memberController = require('../controllers/memberController');
const authMiddleware = require('../middleware/auth');

router.get('/search', authMiddleware, memberController.searchMembers);
router.get('/:id', authMiddleware, memberController.getMemberProfile);

module.exports = router;