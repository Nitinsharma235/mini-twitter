const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { createTweet, getUserTweets, getFeedTweets, likeTweet, unlikeTweet } = require('../controllers/feedController');
const router = express.Router();

router.post('/', authMiddleware,createTweet);
router.get('/user/:username',authMiddleware,getUserTweets);
router.get('/feed',authMiddleware,getFeedTweets);
router.post("/:id/like", authMiddleware, likeTweet);
router.post("/:id/unlike", authMiddleware, unlikeTweet);

module.exports = router;

