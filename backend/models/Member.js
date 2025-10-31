const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      unique: true,
      index: true,
    },
    faction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Gang',
      default: null,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
    },
    rank: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Rank',
      default: null,
    },
    joinDate: {
      type: Date,
      default: Date.now,
    },
    youtubeLink: {
      type: String,
      trim: true,
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: ['active', 'inactive', 'on-leave'],
        message: 'Status must be active, inactive, or on-leave',
      },
      default: 'active',
      index: true,
    },
    permissions: [
      {
        type: String,
        enum: ['manage_members', 'manage_ranks', 'approve_gangs', 'view_logs'],
      },
    ],
    lastActive: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
memberSchema.index({ user: 1 });
memberSchema.index({ faction: 1 });
memberSchema.index({ department: 1 });
memberSchema.index({ rank: 1 });
memberSchema.index({ status: 1 });
memberSchema.index({ joinDate: -1 });

// Method to change status
memberSchema.methods.changeStatus = function (newStatus) {
  if (!['active', 'inactive', 'on-leave'].includes(newStatus)) {
    throw new Error('Invalid status');
  }
  this.status = newStatus;
  if (newStatus === 'active') {
    this.lastActive = Date.now();
  }
  return this.save();
};

// Method to add permission
memberSchema.methods.addPermission = function (permission) {
  if (!this.permissions.includes(permission)) {
    this.permissions.push(permission);
  }
  return this.save();
};

// Method to remove permission
memberSchema.methods.removePermission = function (permission) {
  this.permissions = this.permissions.filter(p => p !== permission);
  return this.save();
};

// Check if member has permission
memberSchema.methods.hasPermission = function (permission) {
  return this.permissions.includes(permission);
};

// Update last active
memberSchema.methods.updateLastActive = function () {
  this.lastActive = Date.now();
  return this.save();
};

module.exports = mongoose.model('Member', memberSchema);