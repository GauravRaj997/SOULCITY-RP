const Gang = require('../models/Gang');
const User = require('../models/User');

// Get all approved gangs
exports.getAllGangs = async (req, res) => {
  try {
    const { page = 1, limit = 12 } = req.query;
    const skip = (page - 1) * limit;

    const gangs = await Gang.find({ status: 'approved', isActive: true })
      .populate('leader', 'username avatarUrl youtubeLink')
      .populate('members', 'username avatarUrl youtubeLink')
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Gang.countDocuments({ status: 'approved', isActive: true });

    res.json({
      gangs,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page),
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch gangs', error: error.message });
  }
};

// Get gang by ID with all details
exports.getGangById = async (req, res) => {
  try {
    const { id } = req.params;

    const gang = await Gang.findById(id)
      .populate('leader', 'username youtubeLink avatarUrl')
      .populate('members', 'username youtubeLink avatarUrl');

    if (!gang) {
      return res.status(404).json({ message: 'Gang not found' });
    }

    res.json(gang);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch gang details', error: error.message });
  }
};

// Create gang (leader role)
exports.createGang = async (req, res) => {
  try {
    const { name, description, logoUrl } = req.body;
    const leaderId = req.user.userId;

    if (!name || !logoUrl) {
      return res.status(400).json({ message: 'Name and logo are required' });
    }

    // Check if gang name already exists
    const existingGang = await Gang.findOne({ name });
    if (existingGang) {
      return res.status(409).json({ message: 'Gang name already exists' });
    }

    const gang = new Gang({
      name,
      description,
      logoUrl,
      leader: leaderId,
      createdBy: leaderId,
      status: 'pending',
    });

    await gang.save();
    await gang.populate('leader', 'username avatarUrl');

    res.status(201).json({
      message: 'Gang created and pending admin approval',
      gang,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create gang', error: error.message });
  }
};

// Update gang (admin or leader)
exports.updateGang = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, logoUrl } = req.body;

    const gang = await Gang.findById(id);
    if (!gang) {
      return res.status(404).json({ message: 'Gang not found' });
    }

    if (gang.leader.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this gang' });
    }

    if (name && name !== gang.name) {
      const existingGang = await Gang.findOne({ name });
      if (existingGang) {
        return res.status(409).json({ message: 'Gang name already exists' });
      }
      gang.name = name;
    }

    if (description) gang.description = description;
    if (logoUrl) gang.logoUrl = logoUrl;

    await gang.save();
    await gang.populate(['leader', 'members'], 'username avatarUrl youtubeLink');

    res.json({ message: 'Gang updated successfully', gang });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update gang', error: error.message });
  }
};

// Delete gang (admin only)
exports.deleteGang = async (req, res) => {
  try {
    const { id } = req.params;

    const gang = await Gang.findById(id);
    if (!gang) {
      return res.status(404).json({ message: 'Gang not found' });
    }

    await Gang.findByIdAndDelete(id);

    res.json({ message: 'Gang deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete gang', error: error.message });
  }
};

// Add member to gang (leader)
exports.addMemberToGang = async (req, res) => {
  try {
    const { gangId, userId } = req.body;

    const gang = await Gang.findById(gangId);
    if (!gang) {
      return res.status(404).json({ message: 'Gang not found' });
    }

    if (gang.leader.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (gang.members.length >= 20) {
      return res.status(400).json({ message: 'Gang has reached maximum members (20)' });
    }

    if (gang.members.includes(userId)) {
      return res.status(400).json({ message: 'User is already a member of this gang' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    gang.members.push(userId);
    await gang.save();
    await gang.populate('members', 'username youtubeLink avatarUrl');

    res.json({ message: 'Member added successfully', gang });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add member', error: error.message });
  }
};

// Remove member from gang (leader)
exports.removeMemberFromGang = async (req, res) => {
  try {
    const { gangId, userId } = req.body;

    const gang = await Gang.findById(gangId);
    if (!gang) {
      return res.status(404).json({ message: 'Gang not found' });
    }

    if (gang.leader.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const memberIndex = gang.members.indexOf(userId);
    if (memberIndex === -1) {
      return res.status(400).json({ message: 'User is not a member of this gang' });
    }

    gang.members.splice(memberIndex, 1);
    await gang.save();
    await gang.populate('members', 'username youtubeLink avatarUrl');

    res.json({ message: 'Member removed successfully', gang });
  } catch (error) {
    res.status(500).json({ message: 'Failed to remove member', error: error.message });
  }
};

// Get gang members
exports.getGangMembers = async (req, res) => {
  try {
    const { id } = req.params;

    const gang = await Gang.findById(id).populate('members', 'username youtubeLink avatarUrl');
    if (!gang) {
      return res.status(404).json({ message: 'Gang not found' });
    }

    res.json({ members: gang.members });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch members', error: error.message });
  }
};

// Approve gang (admin only)
exports.approvGang = async (req, res) => {
  try {
    const { id } = req.params;

    const gang = await Gang.findById(id);
    if (!gang) {
      return res.status(404).json({ message: 'Gang not found' });
    }

    gang.status = 'approved';
    gang.approvedBy = req.user.userId;
    await gang.save();

    res.json({ message: 'Gang approved', gang });
  } catch (error) {
    res.status(500).json({ message: 'Failed to approve gang', error: error.message });
  }
};

// Reject gang (admin only)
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
