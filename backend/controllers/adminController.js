const User = require('../models/User');
const Gang = require('../models/Gang');
const Department = require('../models/Department');
const Rank = require('../models/Rank');

// Get admin dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalGangs = await Gang.countDocuments();
    const approvedGangs = await Gang.countDocuments({ status: 'approved' });
    const pendingGangs = await Gang.countDocuments({ status: 'pending' });
    const totalDepartments = await Department.countDocuments();
    const totalRanks = await Rank.countDocuments();

    res.json({
      totalUsers,
      totalGangs,
      approvedGangs,
      pendingGangs,
      totalDepartments,
      totalRanks,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stats', error: error.message });
  }
};

// Get all pending gangs
exports.getPendingGangs = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const gangs = await Gang.find({ status: 'pending' })
      .populate('leader', 'username email')
      .populate('members', 'username')
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Gang.countDocuments({ status: 'pending' });

    res.json({
      gangs,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page),
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch pending gangs', error: error.message });
  }
};

// Approve gang
exports.approveGang = async (req, res) => {
  try {
    const { id } = req.params;

    const gang = await Gang.findById(id);
    if (!gang) {
      return res.status(404).json({ message: 'Gang not found' });
    }

    gang.status = 'approved';
    gang.approvedBy = req.user.userId;
    await gang.save();
    await gang.populate('leader', 'username');

    res.json({ message: 'Gang approved successfully', gang });
  } catch (error) {
    res.status(500).json({ message: 'Failed to approve gang', error: error.message });
  }
};

// Reject gang
exports.rejectGang = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const gang = await Gang.findById(id);
    if (!gang) {
      return res.status(404).json({ message: 'Gang not found' });
    }

    gang.status = 'rejected';
    await gang.save();

    res.json({ message: 'Gang rejected', reason: reason || 'No reason provided', gang });
  } catch (error) {
    res.status(500).json({ message: 'Failed to reject gang', error: error.message });
  }
};

// Get all users (paginated)
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role = null } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    if (role) filter.role = role;

    const users = await User.find(filter)
      .select('-password')
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    res.json({
      users,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page),
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
};

// Update user role
exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['member', 'leader', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User role updated', user });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update user role', error: error.message });
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Don't allow deleting the last admin
    const adminCount = await User.countDocuments({ role: 'admin' });
    const user = await User.findById(id);

    if (user.role === 'admin' && adminCount === 1) {
      return res.status(400).json({ message: 'Cannot delete the last admin' });
    }

    await User.findByIdAndDelete(id);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete user', error: error.message });
  }
};

// Get all departments for management
exports.getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.find()
      .populate('ranks')
      .populate('members', 'username role');

    res.json({ departments });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch departments', error: error.message });
  }
};

// Get gang statistics by leader
exports.getGangStats = async (req, res) => {
  try {
    const stats = await Gang.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const gangsByMemberCount = await Gang.find()
      .select('name members')
      .populate('leader', 'username')
      .sort({ 'members': -1 })
      .limit(10);

    res.json({
      statusStats: stats,
      topGangsByMembers: gangsByMemberCount,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch gang stats', error: error.message });
  }
};

// Deactivate gang
exports.deactivateGang = async (req, res) => {
  try {
    const { id } = req.params;

    const gang = await Gang.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!gang) {
      return res.status(404).json({ message: 'Gang not found' });
    }

    res.json({ message: 'Gang deactivated', gang });
  } catch (error) {
    res.status(500).json({ message: 'Failed to deactivate gang', error: error.message });
  }
};

// Reactivate gang
exports.reactivateGang = async (req, res) => {
  try {
    const { id } = req.params;

    const gang = await Gang.findByIdAndUpdate(
      id,
      { isActive: true },
      { new: true }
    );

    if (!gang) {
      return res.status(404).json({ message: 'Gang not found' });
    }

    res.json({ message: 'Gang reactivated', gang });
  } catch (error) {
    res.status(500).json({ message: 'Failed to reactivate gang', error: error.message });
  }
};