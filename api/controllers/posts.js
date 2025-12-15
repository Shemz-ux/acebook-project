const Post = require("../models/post");
const User = require("../models/user");
const mongoose = require("mongoose");
const { generateToken } = require("../lib/token");

async function getAllPosts(req, res) {
  const posts = await Post.find()
    .populate("createdBy", "username profile_picture")
    .sort({ created_at: -1 });
  const postsWithLikedBy = posts.map(post => ({
    ...post.toObject(),
    likedBy: post.likedBy.map(id => id.toString())
  }));

  res.status(200).json({ posts: postsWithLikedBy });
}

async function getFriendsPosts(req, res) {
  try {
    const userId = req.user_id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Get posts from friends and the user themselves
    const friendIds = [...user.friends, userId];
    const posts = await Post.find({ createdBy: { $in: friendIds } })
      .populate("createdBy", "username profile_picture")
      .sort({ created_at: -1 });
    
    const postsWithLikedBy = posts.map(post => ({
      ...post.toObject(),
      likedBy: post.likedBy.map(id => id.toString())
    }));

    res.status(200).json({ posts: postsWithLikedBy });
  } catch (err) {
    console.error("Error fetching friends' posts:", err);
    res.status(500).json({ message: "Failed to load friends' posts" });
  }
}

async function getPostsByUser(req, res) {
  try{
    const userId = req.params.userId;
    const posts = await Post.find({ createdBy: userId }).populate("createdBy", "username profile_picture").sort({ created_at: -1});
    const postsWithLikedBy = posts.map(post => ({
      ...post.toObject(),
      likedBy: post.likedBy.map(id => id.toString())
    }));
    res.status(200).json({ posts: postsWithLikedBy });
  } catch (err) {
    console.error("Error fetching user posts:", err)
    res.status(500).json({ message: "Failed to load user posts" });
  }
}

async function createPost(req, res) {
  try{
    const { caption, image } = req.body;
    if(!caption) {
      return res.status(400).json({ message: "Caption is required"})
    }
    // Only validate image URL if one is provided
    if(image && image.trim()) {
      try{
        new URL(image);
      } catch (err) {
        return res.status(400).json({ message: "Invalid image URL"})
      }
    }
    const post = new Post({
      caption,
      image: image && image.trim() ? image : undefined,
      createdBy: req.user_id
    })
  await post.save();
  const newToken = generateToken(req.user_id);
  res.status(201).json({ message: "Post created", token: newToken });
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

async function deletePost(req, res) {
  try{
    const postId = req.params.id
    const userId = req.user_id
    const post = await Post.findById(postId)
    if(!post){
      return res.status(404).json({ message: "Post not found" });
    }
    if (post.createdBy.toString() !== userId) {
      return res.status(403).json({ message: "Unauthorized" })
    }
    await Post.findByIdAndDelete(postId)
    const newToken = generateToken(userId)
    res.status(200).json({ message: "Post deleted", token: newToken })
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ message: "Falied to delete post " })
  }
}

async function likePost(req, res) {
  try{
    // console.log("Like request from user", req.user_id)
    const updatedPost = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 }, $addToSet: { likedBy: req.user_id } },
      { new: true }
    ).populate('createdBy');
    // console.log("Liked by array:", updatedPost.likedBy.map(id => id.toString()))
    if (!updatedPost){
      return res.status(404).json({ message: "Post not found" });
    }
    const postWithLikedBy = {
      ...updatedPost.toObject(),
      likedBy: updatedPost.likedBy.map(id => id.toString())
    };
    const newToken = generateToken(req.user_id);
    res.status(200).json({ post: postWithLikedBy, token: newToken });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function unlikePost(req, res) {
  try{
    // console.log("Unlike request from user", req.user_id)
    const updatedPost = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: -1 },
        $pull: { likedBy: req.user_id } },
      { new: true }
    ).populate('createdBy');
    // console.log("Liked by array:", updatedPost.likedBy.map(id => id.toString()))
    if (!updatedPost){
      return res.status(404).json({ message: "Post not found" });
    }
    const postWithLikedBy = {
      ...updatedPost.toObject(),
      likedBy: updatedPost.likedBy.map(id => id.toString())
    };
    const newToken = generateToken(req.user_id);
    res.status(200).json({ post: postWithLikedBy, token: newToken });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

const PostsController = {
  getAllPosts: getAllPosts,
  getFriendsPosts: getFriendsPosts,
  getPostsByUser: getPostsByUser,
  createPost: createPost,
  deletePost: deletePost,
  likePost: likePost,
  unlikePost: unlikePost
};

module.exports = PostsController;
