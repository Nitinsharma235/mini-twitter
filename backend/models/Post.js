const mongoose = require('mongoose');

const tweetSchema = new mongoose.Schema({
    userID : { type: mongoose.Schema.Types.ObjectId, ref: 'User', required:true},
    content :{ type: String, required: true, maxlength:280},
    createdAt : { type: Date, default: Date.now},
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    likesCount: { type: Number, default: 0 },
})

module.exports = mongoose.model('Tweet',tweetSchema);