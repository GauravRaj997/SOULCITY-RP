const Rank = require('../models/Rank');
const User = require('../models/User');
const logger = require('../utils/logger');

/**
 * @desc   Get all ranks for a department
 * @route  GET /api/ranks/department/:departmentId
 * @access Public
 */
exports.getRanksByDepartment = async (req, res) => {
  try {
    const { departmentId } = req.params;

    const ranks = await Rank.find({ department: departmentId, isActive: true })
      .populate('members', 'username youtubeLink avatarUrl')
      .sort('level');

    res.status(200).json({
      success: true,
      message: 'Ranks fetched successfully',
      ranks,
    });
  } catch (error) {
    logger.error('Get ranks error', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ranks',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * @desc   Get all members in a rank
 * @route  GET /api/ranks/:id/members
 * @access Public
 */
exports.getRankMembers = async (req, res) => {
  try {
    const { id } = req.params;

    const rank = await Rank.findById(id).populate('members', 'username youtubeLink avatarUrl');

    if (!rank) {
      return res.status(404).json({
        success: false,
        message: 'Rank not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Rank members fetched successfully',
      rank,
      members: rank.members,
    });
  } catch (error) {
    logger.error('Get rank members error', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch rank members',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * @desc   Create a new rank
 * @route  POST /api/ranks
 * @access Admin only
 */
exports.createRank = async (req, res) => {
  try {
    const { name, departmentId, level, badge, description } = req.body;

    if (!name || !departmentId || level === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Name, department ID, and level are required',
      });
    }

    // Check if level already exists in department
    const existingRank = await Rank.findOne({ department: departmentId, level });
    if (existingRank) {
      return res.status(409).json({
        success: false,
        message: 'Rank level already exists in this department',
      });
    }

    const rank = new Rank({
      name: name.trim(),
      department: departmentId,
      level,
      badge: badge || null,
      description: description || '',
      members: [],
    });

    await rank.save();

    logger.info(`Rank created: ${name} at level ${level}`);

    res.status(201).json({
      success: true,
      message: 'Rank created successfully',
      rank,
    });
  } catch (error) {
    logger.error('Create rank error', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create rank',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * @desc   Update a rank
 * @route  PUT /api/ranks/:id
 * @access Admin only
 */
exports.updateRank = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, badge, description } = req.body;

    const rank = await Rank.findById(id);
    if (!rank) {
      return res.status(404).json({
        success: false,
        message: 'Rank not found',
      });
    }

    if (name) rank.name = name.trim();
    if (badge !== undefined) rank.badge = badge || null;
    if (description !== undefined) rank.description = description;

    await rank.save();

    logger.info(`Rank updated: ${rank.name}`);

    res.status(200).json({
      success: true,
      message: 'Rank updated successfully',
      rank,
    });
  } catch (error) {
    logger.error('Update rank error', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update rank',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * @desc   Delete a rank
 * @route  DELETE /api/ranks/:id
 * @access Admin only
 */
exports.deleteRank = async (req, res) => {
  try {
    const { id } = req.params;

    const rank = await Rank.findById(id);
    if (!rank) {
      return res.status(404).json({
        success: false,
        message: 'Rank not found',
      });
    }

    // Remove rank from department
    const Department = require('../models/Department');
    const department = await Department.findById(rank.department);
    if (department) {
      department.ranks = department.ranks.filter(r => r.toString() !== id);
      await department.save();
    }

    await Rank.findByIdAndDelete(id);

    logger.info(`Rank deleted: ${rank.name}`);

    res.status(200).json({
      success: true,
      message: 'Rank deleted successfully',
    });
  } catch (error) {
    logger.error('Delete rank error', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete rank',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * @desc   Add a member to a rank
 * @route  POST /api/ranks/:id/members/add
 * @access Admin only
 */
exports.addMemberToRank = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required',
      });
    }

    const rank = await Rank.findById(id);
    if (!rank) {
      return res.status(404).json({
        success: false,
        message: 'Rank not found',
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (rank.members.includes(userId)) {
      return res.status(400).json({
        success: false,
        message: 'User is already in this rank',
      });
    }

    rank.members.push(userId);
    await rank.save();
    await rank.populate('members', 'username youtubeLink avatarUrl');

    logger.info(`Member added to rank: ${user.username} -> ${rank.name}`);

    res.status(200).json({
      success: true,
      message: 'Member added to rank successfully',
      rank,
    });
  } catch (error) {
    logger.error('Add member to rank error', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add member to rank',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * @desc   Remove a member from a rank
 * @route  POST /api/ranks/:id/members/remove
 * @access Admin only
 */
exports.removeMemberFromRank = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required',
      });
    }

    const rank = await Rank.findById(id);
    if (!rank) {
      return res.status(404).json({
        success: false,
        message: 'Rank not found',
      });
    }

    const index = rank.members.indexOf(userId);
    if (index === -1) {
      return res.status(400).json({
        success: false,
        message: 'User is not in this rank',
      });
    }

    rank.members.splice(index, 1);
    await rank.save();
    await rank.populate('members', 'username youtubeLink avatarUrl');

    logger.info(`Member removed from rank: ${rank.name}`);

    res.status(200).json({
      success: true,
      message: 'Member removed from rank successfully',
      rank,
    });
  } catch (error) {
    logger.error('Remove member from rank error', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove member from rank',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};