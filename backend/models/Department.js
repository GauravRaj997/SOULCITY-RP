const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      enum: {
        values: ['LSPD', 'BCSO', 'EMS'],
        message: 'Department name must be LSPD, BCSO, or EMS',
      },
      required: [true, 'Department name is required'],
      unique: true,
      index: true,
    },
    type: {
      type: String,
      enum: {
        values: ['police', 'ems'],
        message: 'Department type must be police or ems',
      },
      required: [true, 'Department type is required'],
      index: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: 'A department in Soul City RP',
    },
    logoUrl: {
      type: String,
      trim: true,
      default: null,
    },
    ranks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Rank',
      },
    ],
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    status: {
      type: String,
      enum: {
        values: ['pending', 'approved'],
        message: 'Status must be pending or approved',
      },
      default: 'approved',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    memberCount: {
      type: Number,
      default: 0,
    },
    rankCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
departmentSchema.index({ name: 1 });
departmentSchema.index({ type: 1, isActive: 1 });
departmentSchema.index({ createdAt: -1 });

// Update counts
departmentSchema.pre('save', function (next) {
  this.memberCount = this.members.length;
  this.rankCount = this.ranks.length;
  next();
});

// Method to add rank
departmentSchema.methods.addRank = function (rankId) {
  if (!this.ranks.includes(rankId)) {
    this.ranks.push(rankId);
    this.rankCount = this.ranks.length;
  }
  return this.save();
};

// Method to remove rank
departmentSchema.methods.removeRank = function (rankId) {
  const index = this.ranks.indexOf(rankId);
  if (index > -1) {
    this.ranks.splice(index, 1);
    this.rankCount = this.ranks.length;
  }
  return this.save();
};

// Method to add member
departmentSchema.methods.addMember = function (userId) {
  if (!this.members.includes(userId)) {
    this.members.push(userId);
    this.memberCount = this.members.length;
  }
  return this.save();
};

// Method to remove member
departmentSchema.methods.removeMember = function (userId) {
  const index = this.members.indexOf(userId);
  if (index > -1) {
    this.members.splice(index, 1);
    this.memberCount = this.members.length;
  }
  return this.save();
};

// Check if user is member
departmentSchema.methods.isMember = function (userId) {
  return this.members.some(memberId => memberId.toString() === userId.toString());
};

module.exports = mongoose.model('Department', departmentSchema);