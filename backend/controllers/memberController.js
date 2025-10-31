const User = require('../models/User');

exports.searchMembers = async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q) {
      return res.status(400).json({ message: 'Search query required' });
    }

    const members = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } }
      ]
    })
      .select('username email avatarUrl youtubeLink')
      .limit(parseInt(limit));

    res.json({ members });
  } catch (error) {
    res.status(500).json({ message: 'Search failed', error: error.message });
  }
};

exports.getMemberProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const member = await User.findById(id).select('-password');
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }

    res.json(member);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch member', error: error.message });
  }
};