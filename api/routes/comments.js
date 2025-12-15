const express = require("express");
const CommentsController = require("../controllers/comments");
const tokenChecker = require('../middleware/tokenChecker')
const router = express.Router();

router.delete("/:comment_id", tokenChecker, CommentsController.deleteComment);

module.exports = router;
