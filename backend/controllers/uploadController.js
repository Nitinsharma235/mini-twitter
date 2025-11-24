const User = require("../models/User");

exports.uploadProfilePic = async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ success: false, message: "No file uploaded" });

    const profilePicUrl = `/uploads/${req.file.filename}`;

    await User.findByIdAndUpdate(req.user.id, { profilePic: profilePicUrl },  { new: true } );

    res.json({ success: true, profilePic: profilePicUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Upload failed" });
  }
};