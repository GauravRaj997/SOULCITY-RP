const User = require('../models/User');
const logger = require('../utils/logger');

/**
 * @desc   Get current user profile
 * @route  GET /api/users/profile
 * @access Private
 */
exports.getUserProfile = async (req, res) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    const user = await User.findById(userId)
      .select('-password')
      .populate('faction', 'name logo');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is inactive',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      user,
    });
  } catch (error) {
    logger.error('Get profile error', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * @desc   Update user profile
 * @route  PUT /api/users/profile
 * @access Private
 */
exports.updateUserProfile = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { username, youtubeLink, avatarUrl } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    // Find user
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Update username if provided and different
    if (username && username !== user.username) {
      // Validate new username
      if (username.length < 3) {
        return res.status(400).json({
          success: false,
          message: 'Username must be at least 3 characters long',
        });
      }

      if (username.length > 30) {
        return res.status(400).json({
          success: false,
          message: 'Username cannot exceed 30 characters',
        });
      }

      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        return res.status(400).json({
          success: false,
          message: 'Username can only contain letters, numbers, and underscores',
        });
      }

      // Check if username is already taken
      const existingUser = await User.findOne({
        username: username.trim(),
        _id: { $ne: userId },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'Username already taken',
        });
      }

      user.username = username.trim();
    }

    // Update YouTube link if provided
    if (youtubeLink !== undefined) {
      if (youtubeLink === '' || youtubeLink === null) {
        user.youtubeLink = null;
      } else {
        // Validate YouTube URL
        if (!/^(https?:\/\/)?(www\.)?youtube\.com\/watch\?v=|youtu\.be\//.test(youtubeLink)) {
          return res.status(400).json({
            success: false,
            message: 'Please provide a valid YouTube URL',
          });
        }
        user.youtubeLink = youtubeLink.trim();
      }
    }

    // Update avatar URL if provided
    if (avatarUrl !== undefined) {
      if (avatarUrl === '' || avatarUrl === null) {
        user.avatarUrl = null;
      } else {
        // Basic URL validation
        try {
          new URL(avatarUrl);
          user.avatarUrl = avatarUrl.trim();
        } catch {
          return res.status(400).json({
            success: false,
            message: 'Please provide a valid image URL',
          });
        }
      }
    }

    // Save updated user
    const updatedUser = await user.save();

    logger.info(`User profile updated: ${userId}`);

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser.toJSON(),
    });
  } catch (error) {
    logger.error('Update profile error', error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * @desc   Change user password
 * @route  POST /api/users/change-password
 * @access Private
 */
exports.changePassword = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required (currentPassword, newPassword, confirmPassword)',
      });
    }

    // Check if new passwords match
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New passwords do not match',
      });
    }

    // Validate new password length
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long',
      });
    }

    // Check if new password is same as current
    if (newPassword === currentPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from current password',
      });
    }

    // Get user with password field
    const user = await User.findById(userId).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Verify current password
    const isPasswordValid = await user.comparePassword(currentPassword);

    if (!isPasswordValid) {
      logger.warn(`Failed password change attempt for user: ${user.username}`);
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    // Set new password
    user.password = newPassword;

    // Save user (password will be hashed in pre-save hook)
    await user.save();

    logger.info(`Password changed for user: ${user.username}`);

    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    logger.error('Change password error', error);
    res.status(500).json({
      success: false,
      message: 'Error changing password',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * @desc   Delete user account
 * @route  DELETE /api/users/account
 * @access Private
 */
exports.deleteAccount = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { password } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required to delete account',
      });
    }

    // Get user with password
    const user = await User.findById(userId).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Password is incorrect',
      });
    }

    // Delete user
    await User.findByIdAndDelete(userId);

    logger.info(`User account deleted: ${user.username}`);

    res.status(200).json({
      success: true,
      message: 'Account deleted successfully. We hope to see you again!',
    });
  } catch (error) {
    logger.error('Delete account error', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting account',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * @desc   Get user by ID (public info only)
 * @route  GET /api/users/:id
 * @access Public
 */
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id)
      .select('username avatarUrl youtubeLink role createdAt')
      .populate('faction', 'name');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'User retrieved successfully',
      user,
    });
  } catch (error) {
    logger.error('Get user by ID error', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving user',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * @desc   Search users by username
 * @route  GET /api/users/search?q=query
 * @access Private
 */
exports.searchUsers = async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || q.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Search query is required',
      });
    }

    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
      ],
    })
      .select('username email avatarUrl youtubeLink role')
      .limit(Math.min(parseInt(limit), 50));

    res.status(200).json({
      success: true,
      message: 'Search completed',
      users,
      count: users.length,
    });
  } catch (error) {
    logger.error('Search users error', error);
    res.status(500).json({
      success: false,
      message: 'Error searching users',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};