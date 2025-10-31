const Department = require('../models/Department');
const Rank = require('../models/Rank');
const User = require('../models/User');

// Get all departments
exports.getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.find({ isActive: true })
      .populate('ranks')
      .populate('members', 'username avatarUrl');

    res.json({ departments });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch departments', error: error.message });
  }
};

// Get department by ID with ranks
exports.getDepartmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const department = await Department.findById(id)
      .populate({
        path: 'ranks',
        populate: { path: 'members', select: 'username youtubeLink avatarUrl' }
      })
      .populate('members', 'username avatarUrl');

    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    // Sort ranks by level (highest first)
    department.ranks = department.ranks.sort((a, b) => a.level - b.level);

    res.json(department);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch department', error: error.message });
  }
};

// Get all ranks for a department
exports.getDepartmentRanks = async (req, res) => {
  try {
    const { id } = req.params;

    const department = await Department.findById(id).populate({
      path: 'ranks',
      populate: { path: 'members', select: 'username youtubeLink avatarUrl' }
    });

    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    // Sort ranks by level
    const ranks = department.ranks.sort((a, b) => a.level - b.level);

    res.json({ ranks });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch ranks', error: error.message });
  }
};

// Get members by rank
exports.getMembersByRank = async (req, res) => {
  try {
    const { rankId } = req.params;

    const rank = await Rank.findById(rankId).populate('members', 'username youtubeLink avatarUrl');

    if (!rank) {
      return res.status(404).json({ message: 'Rank not found' });
    }

    res.json({ rank, members: rank.members });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch members', error: error.message });
  }
};

// Get all members of a department
exports.getDepartmentMembers = async (req, res) => {
  try {
    const { id } = req.params;

    const department = await Department.findById(id).populate('members', 'username avatarUrl youtubeLink');

    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    res.json({ members: department.members });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch members', error: error.message });
  }
};

// Create department (admin only)
exports.createDepartment = async (req, res) => {
  try {
    const { name, type, description, logoUrl } = req.body;

    const existingDept = await Department.findOne({ name });
    if (existingDept) {
      return res.status(409).json({ message: 'Department already exists' });
    }

    const department = new Department({
      name,
      type,
      description,
      logoUrl,
      status: 'approved'
    });

    await department.save();

    res.status(201).json({ message: 'Department created', department });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create department', error: error.message });
  }
};

// Update department (admin only)
exports.updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const { description, logoUrl } = req.body;

    const department = await Department.findById(id);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    if (description) department.description = description;
    if (logoUrl) department.logoUrl = logoUrl;

    await department.save();

    res.json({ message: 'Department updated', department });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update department', error: error.message });
  }
};
exports.createRank = async (req, res) => {
  try {
    const { name, departmentId, level, badge } = req.body;

    if (!name || !departmentId || !level) {
      return res.status(400).json({ message: 'Name, department, and level are required' });
    }

    const Department = require('../models/Department');
    const Rank = require('../models/Rank');

    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    const existingRank = await Rank.findOne({ department: departmentId, level });
    if (existingRank) {
      return res.status(409).json({ message: 'Rank level already exists in this department' });
    }

    const rank = new Rank({
      name,
      department: departmentId,
      level,
      badge: badge || null,
      members: []
    });

    await rank.save();
    department.ranks.push(rank._id);
    await department.save();

    res.status(201).json({ message: 'Rank created', rank });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create rank', error: error.message });
  }
};