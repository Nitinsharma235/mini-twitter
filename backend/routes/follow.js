const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { followUser,unfollowUser,getFollowStatus, getFollowers, getFollowing} = require('../controllers/followController');
const router = express.Router();

router.post('/follow/:username',authMiddleware,followUser);
router.post('/unfollow/:username',authMiddleware,unfollowUser);
router.get('/follow/status/:username',authMiddleware,getFollowStatus);
router.get("/:username/followers", authMiddleware, getFollowers);
router.get("/:username/following", authMiddleware, getFollowing);

module.exports = router;