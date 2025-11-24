const Tweet = require('../models/Post');
const User = require("../models/User");
const Follow = require("../models/Follow");
const redisClient = require("../redisClient");
const { getIO } = require("../socket");

exports.createTweet = async (req, res) => {
  try {
    const userID = req.user.id;
    const { content } = req.body;

    if (!content || content.length > 280) {
      return res.status(400).json({ error: "Tweet should be 1-280 characters" });
    }

    const tweet = await Tweet.create({ userID, content });

    const user = await User.findById(userID);
    if (user) {
      await redisClient.del(`tweets:${user.username}`);
      await redisClient.del(`user:${user.username}`);
    }

    const populatedTweet = await tweet.populate("userID", "username");

    const io = getIO();
    io.emit("newTweet", populatedTweet);

    res.status(201).json({ success: true, msg: "Tweet created successfully", tweet: populatedTweet });

  } catch (err) {
    console.error("Error in createTweet:", err);
    res.status(500).json({ error: err.message || "Server error" });
  }
};

exports.getUserTweets = async (req, res) => {
  try {
    const { username } = req.params;

    const userKey = `user:${username}`;
    let user = await redisClient.get(userKey);

    if (user) user = JSON.parse(user);
    else {
      user = await User.findOne({ username });
      if (!user) return res.status(404).json({ error: "User not found" });
      await redisClient.setEx(userKey, 60, JSON.stringify(user));
    }

    const tweetKey = `tweets:${username}`;
    let tweets = await redisClient.get(tweetKey);

    if (tweets) {
      tweets = JSON.parse(tweets);
      return res.status(200).json({ success: true, user, tweets, source: "redis" });
    }

    const tweetsFromDB = await Tweet.find({ userID: user._id })
      .populate("userID", "username")
      .select("_id content userID createdAt likes likesCount")
      .sort({ createdAt: -1 })
      .limit(50);

    await redisClient.setEx(tweetKey, 60, JSON.stringify(tweetsFromDB));

    res.status(200).json({ success: true, user, tweets: tweetsFromDB, source: "db" });

  } catch (err) {
    console.error("Error in getUserTweets:", err);
    res.status(500).json({ error: err.message || "Server error" });
  }
};

exports.getFeedTweets = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const followings = await Follow.find({ followerId: userId });
    const followingIds = followings.map(f => f.followingId);

    if (followingIds.length === 0) {
      return res.status(200).json({ success: true, page, totalPages: 0, totalTweets: 0, tweets: [] });
    }

    const tweets = await Tweet.find({ userID: { $in: followingIds } })
      .populate("userID", "username")
      .select("_id content userID createdAt likes likesCount")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalTweets = await Tweet.countDocuments({ userID: { $in: followingIds } });

    res.status(200).json({
      success: true,
      page,
      totalPages: Math.ceil(totalTweets / limit),
      totalTweets,
      tweets,
    });
  } catch (err) {
    console.error("Error in getFeedTweets:", err);
    res.status(500).json({ error: err.message || "Server error" });
  }
};

exports.likeTweet = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id; 

    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const tweet = await Tweet.findById(id);
    if (!tweet) return res.status(404).json({ message: "Tweet not found" });

    if (!tweet.likes.includes(userId)) {
      tweet.likes.push(userId);
      tweet.likesCount = tweet.likes.length;
      await tweet.save();
    }

    const io = getIO();
    io.emit("tweetLiked", {
      tweetId: tweet._id,
      likesCount: tweet.likesCount,
    });

    res.json({ message: "Liked successfully", likesCount: tweet.likesCount });
  } catch (err) {
    console.error("Error liking tweet:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.unlikeTweet = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const tweet = await Tweet.findById(id);
    if (!tweet) return res.status(404).json({ message: "Tweet not found" });

    const index = tweet.likes.indexOf(userId);
    if (index !== -1) {
      tweet.likes.splice(index, 1);
      tweet.likesCount = tweet.likes.length;
      await tweet.save();
    }

    const io = getIO();
    io.emit("tweetLiked", {
      tweetId: tweet._id,
      likesCount: tweet.likesCount,
    });

    res.json({ message: "Unliked successfully", likesCount: tweet.likesCount });
  } catch (err) {
    console.error("Error unliking tweet:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateUserProfile = async (req, res) => {
  try {
    const userID = req.user.id;
    const updates = req.body;

    const user = await User.findByIdAndUpdate(userID, updates, { new: true });
    if (!user) return res.status(404).json({ error: "User not found" });

    await redisClient.del(`user:${user.username}`);

    res.status(200).json({ success: true, user });
  } catch (err) {
    console.error("Error in updateUserProfile:", err);
    res.status(500).json({ error: err.message || "Server error" });
  }
};
