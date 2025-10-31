const mongoose = require('mongoose');

const rankSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Rank name is required'],
      trim: true,
      minlength: [2, 'Rank name must be at least 2 characters'],
      maxlength: [50, 'Rank name cannot exceed 50 characters'],
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
      index: true,
    },
    level: {
      type: Number,
      required: [true, 'Rank level is required'],
      min: [1, 'Rank level must be at least 1'],
      max: [100, 'Rank level cannot exceed 100'],
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    badge: {
      type: String,
      trim: true,
      default: null,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, 'Description cannot exceed 300 characters'],
      default: '',
    },
    salary: {
      type: Number,
      default: 0,
    },
    permissions: [
      {
        type: String,
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    memberCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Unique index for department and level combination
rankSchema.index({ department: 1, level: 1 }, { unique: true });
rankSchema.index({ department: 1, isActive: 1 });
rankSchema.index({ level: 1 });

// Update member count
rankSchema.pre('save', function (next) {
  this.memberCount = this.members.length;
  next();
});

// Sort ranks by level
rankSchema.query.byLevel = function () {
  return this.sort({ level: 1 });
};

// Add member to rank
rankSchema.methods.addMember = async function (userId) {
  if (this.members.includes(userId)) {
    throw new Error('User is already in this rank');
  }
  this.members.push(userId);
  this.memberCount = this.members.length;
  return this.save();
};

// Remove member from rank
rankSchema.methods.removeMember = async function (userId) {
  const index = this.members.indexOf(userId);
  if (index === -1) {
    throw new Error('User is not in this rank');
  }
  this.members.splice(index, 1);
  this.memberCount = this.members.length;
  return this.save();
};

// Check if user is in rank
rankSchema.methods.hasMember = function (userId) {
  return this.members.some(memberId => memberId.toString() === userId.toString());
};

// Get rank info with populated members
rankSchema.statics.getRankWithMembers = async function (rankId) {
  return await this.findById(rankId)
    .populate('members', 'username email youtubeLink avatarUrl')
    .populate('department', 'name type');
};

module.exports = mongoose.model('Rank', rankSchema);