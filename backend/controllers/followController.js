const Follow = require("../models/Follow");
const User = require("../models/User");
const mongoose = require("mongoose");

exports.followUser = async (req, res) => {
  try {
    const { username } = req.params;
    console.log(" username param:", username);
    console.log(" req.user:", req.user);

    const followerId = new mongoose.Types.ObjectId(req.user.id);
    console.log(" followerId:", followerId);

    const userToFollow = await User.findOne({ username });
    console.log(" userToFollow:", userToFollow);

    if (!userToFollow) return res.status(404).json({ error: "User not found" });

    const followingId = userToFollow._id;

    if (followerId.equals(followingId)) {
      return res.status(400).json({ error: "You cannot follow yourself" });
    }

    const alreadyFollowing = await Follow.findOne({ followerId, followingId });
    console.log(" alreadyFollowing:", alreadyFollowing);

    if (alreadyFollowing) {
      return res.status(400).json({ error: "You already follow this user" });
    }

    const newFollow = await Follow.create({ followerId, followingId });
    console.log(" new follow created:", newFollow);

    res.status(201).json({ success: true, msg: "Followed successfully" });
  } catch (err) {
    console.error(" Error in followUser:", err);
    res.status(500).json({ error: err.message || "Server error" });
  }
};

exports.unfollowUser = async (req, res) => {
  try {
    const { username } = req.params;  
    const followerId = req.user.id;   

    const userToUnfollow = await User.findOne({ username });
    if (!userToUnfollow) return res.status(404).json({ error: "User not found" });

    const followingId = userToUnfollow._id;

    const follow = await Follow.findOneAndDelete({ followerId, followingId });
    if (!follow) {
      return res.status(400).json({ error: "you are not following this user" });
    }

    res.status(200).json({ success: true, msg: "unfollowed successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message || "Server error" });
  }
};

exports.getFollowStatus = async (req, res) => {
  try {
    const loggedInUserId = req.user.id; 
    const { username } = req.params;

    const userToCheck = await User.findOne({ username });
    if (!userToCheck) return res.status(404).json({ error: "User not found" });

    const followRecord = await Follow.findOne({
      followerId: loggedInUserId,
      followingId: userToCheck._id,
    });

    res.status(200).json({
      success: true,
      isFollowing: !!followRecord, 
    });
  } catch (err) {
    res.status(500).json({ error: err.message || "Server error" });
  }
};


exports.getFollowers = async (req, res) => {
  try {
    const { username } = req.params;
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ error: "User not found" });

    const followers = await Follow.find({ followingId: user._id })
      .populate("followerId", "username");

    res.json({
      success: true,
      followers: followers.map(f => f.followerId.username),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getFollowing = async (req, res) => {
  try {
    const { username } = req.params;
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ error: "User not found" });

    const following = await Follow.find({ followerId: user._id })
      .populate("followingId", "username");

    res.json({
      success: true,
      following: following.map(f => f.followingId.username),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
