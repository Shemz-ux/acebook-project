const mongoose = require("mongoose");

const CommentSchema = new mongoose.Schema({
    post_id : {
        type: mongoose.Schema.Types.ObjectId, // id reference
        ref: "Post", // population support 
        required: true,
    },
    text: { type: String, required: true},
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    likedBy: {
        type: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        }],
        default: []
    },
    created_at: { type: Date, default: Date.now }
}); 

// create index to optimise comment retrieval for posts
CommentSchema.index({ post_id: 1 });

const Comment = mongoose.model("Comment", CommentSchema);
module.exports = Comment;