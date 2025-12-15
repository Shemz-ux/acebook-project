const Comment = require("../models/comment");
const Post = require("../models/post");
const mongoose = require("mongoose");

async function getCommentsForPost(req, res) {
  try {
    // DB call
    const post_id = req.params.post_id;
    // is post_id present check
    if (!post_id) {
      return res.status(400).json({ message: "post_id is required" });
    }
    // post_id in ObjectID format check
    if (!mongoose.Types.ObjectId.isValid(post_id)) {
      return res
        .status(400)
        .json({ message: "post_id needs to be of ObjectID format" });
    }
    const commentsForPost = await Comment.find({ post_id })
      .populate("author", "username profile_picture")
      .exec();
    res.status(200).json({ comments: commentsForPost });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function addComment(req, res) {
  try {
    // get post DB call
    const post_id = req.params.post_id;
    // validate post_id
    if (!post_id) {
      return res.status(400).json({ message: "post_id is required" });
    }
    if (!mongoose.Types.ObjectId.isValid(post_id)) {
      return res
        .status(400)
        .json({ message: "post_id needs to be of ObjectID format" });
    }
    const text = req.body.text; // shorter: const {text} = req.body; js obj destructuring
    // validate text
    if (!text || !text.trim()) {
      // !text for catching other data types
      return res.status(400).json({ message: "text is required" });
    }
    // create comment
    const comment = await Comment.create({
      post_id,
      text: text.trim(),
      author: req.user_id, // from tokenChecker.js middleware
    });
    await comment.populate("author", "username profile_picture");

    await Post.findByIdAndUpdate(post_id, { $inc: { comments: 1 } });
    const post = await Post.findById(post_id).select("comments");
    // respond with the comment obj so the UI can use it for the reactive update
    return res.status(201).json({ comment, comments: post.comments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function deleteComment(req, res) {
  try {
    const comment_id = req.params.comment_id;
    if (!comment_id) {
      return res.status(400).json({ message: "comment_id is required" });
    }
    if (!mongoose.Types.ObjectId.isValid(comment_id)) {
      return res
        .status(400)
        .json({ message: "comment_id needs to be of ObjectID format" });
    }
    const comment = await Comment.findById(comment_id);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }
    if (comment.author.toString() !== req.user_id) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    await Comment.findByIdAndDelete(comment_id)
    await Post.findByIdAndUpdate(comment.post_id, { $inc: { comments: -1 } });
    const post = await Post.findById(comment.post_id).select("comments");
    return res.status(200).json({ message: "Comment deleted", comments: post.comments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = {
  getCommentsForPost,
  addComment,
  deleteComment,
};
