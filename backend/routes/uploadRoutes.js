const express = require("express");
const router = express.Router();
const upload = require("../middlewares/uploadMiddleware");
const { uploadProfilePic } = require("../controllers/uploadController");
const authMiddleware = require('../middlewares/authMiddleware');

router.post("/profile-pic", authMiddleware ,upload.single("profilePic"), uploadProfilePic);

module.exports = router;
