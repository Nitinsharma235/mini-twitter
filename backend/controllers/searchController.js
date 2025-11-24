const User = require('../models/User');
const Tweet = require('../models/Post');

exports.search = async (req, res) => {
  try {
    const q = req.query.q;
    if (!q) return res.status(400).json({ error: "Query required" });

    const users = await User.find({
      username: { $regex: q, $options: 'i' }
    }).select('username email');

    const tweets = await Tweet.find({
      content: { $regex: q, $options: 'i' }
    }).populate('userID', 'username');

    res.status(200).json({ success: true, users, tweets });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
