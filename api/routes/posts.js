const express = require("express");
const router = express.Router();

const PostsController = require("../controllers/posts");
const CommentsController = require("../controllers/comments")

const tokenChecker = require("../middleware/tokenChecker")

router.get("/", tokenChecker, PostsController.getAllPosts);
router.get("/friends", tokenChecker, PostsController.getFriendsPosts);
router.get("/user/:userId", tokenChecker, PostsController.getPostsByUser)
router.post("/", tokenChecker, PostsController.createPost);
router.delete("/:id", tokenChecker, PostsController.deletePost);
router.put("/:id/like", tokenChecker, PostsController.likePost)
router.put("/:id/unlike", tokenChecker, PostsController.unlikePost)
router.get("/:post_id/comments", tokenChecker, CommentsController.getCommentsForPost)
router.post("/:post_id/comments", tokenChecker, CommentsController.addComment)

module.exports = router;
