const mongoose = require('mongoose');

const gangSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Gang name is required'],
      unique: true,
      trim: true,
      minlength: [2, 'Gang name must be at least 2 characters'],
      maxlength: [50, 'Gang name cannot exceed 50 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    logoUrl: {
      type: String,
      required: [true, 'Gang logo URL is required'],
      trim: true,
    },
    leader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Gang leader is required'],
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    status: {
      type: String,
      enum: {
        values: ['pending', 'approved', 'rejected'],
        message: 'Status must be pending, approved, or rejected',
      },
      default: 'pending',
      index: true, // Index for faster filtering
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator must be specified'],
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      default: null,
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
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
gangSchema.index({ status: 1, isActive: 1 });
gangSchema.index({ leader: 1 });
gangSchema.index({ createdBy: 1 });
gangSchema.index({ createdAt: -1 });
gangSchema.index({ name: 'text', description: 'text' }); // Text search

// Validate member count
gangSchema.pre('save', function (next) {
  if (this.members.length > 20) {
    return next(new Error('Maximum 20 members allowed in a gang'));
  }
  this.memberCount = this.members.length;
  next();
});

// Update member count when modified
gangSchema.methods.updateMemberCount = function () {
  this.memberCount = this.members.length;
  return this.save();
};

// Check if user is gang leader
gangSchema.methods.isLeader = function (userId) {
  return this.leader.toString() === userId.toString();
};

// Check if user is gang member
gangSchema.methods.isMember = function (userId) {
  return this.members.some(memberId => memberId.toString() === userId.toString());
};

// Add member to gang
gangSchema.methods.addMember = async function (userId) {
  if (this.members.length >= 20) {
    throw new Error('Maximum 20 members reached');
  }
  if (this.isMember(userId)) {
    throw new Error('User is already a member');
  }
  this.members.push(userId);
  this.memberCount = this.members.length;
  return this.save();
};

// Remove member from gang
gangSchema.methods.removeMember = async function (userId) {
  const index = this.members.indexOf(userId);
  if (index === -1) {
    throw new Error('User is not a member');
  }
  this.members.splice(index, 1);
  this.memberCount = this.members.length;
  return this.save();
};

module.exports = mongoose.model('Gang', gangSchema);