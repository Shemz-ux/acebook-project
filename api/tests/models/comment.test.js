require("../mongodb_helper");
const mongoose = require("mongoose")
const Comment = require("../../models/comment");
const Post = require("../../models/post")

describe("Comment model", () => {
  let postId;
  let userId;

  beforeEach(async () => {
    await Comment.deleteMany({});
    await Post.deleteMany({});
    userId = new mongoose.Types.ObjectId();
    const post = await Post.create({
      caption: "test post",
      image: "test image",
      createdBy: userId
    });
    postId = post._id;
  })

  it("has post_id, text, author, likedBy, created_at", () => {
    const comment = new Comment({
      post_id: postId,
      text: "test comment",
      author: userId
    });
    expect(comment.post_id.toString()).toEqual(postId.toString());
    expect(comment.text).toEqual("test comment");
    expect(comment.author.toString()).toEqual(userId.toString());
    expect(comment.likedBy).toEqual([]);
    expect(comment.created_at).toBeDefined;
  })
  it("requires post_id, text, and author", () => {
    const comment = new Comment({});
    const error = comment.validateSync();

    expect(error.errors.post_id).toBeDefined();
    expect(error.errors.text).toBeDefined();
    expect(error.errors.author).toBeDefined();
  });

  it("can save a comment", async () => {
    const comment = new Comment({
      post_id: postId,
      text: "test comment",
      author: userId
    });
    await comment.save();
    const comments = await Comment.find();
    expect(comments.length).toBe(1);
    expect(comments[0].text).toBe("test comment");
    expect(comments[0].likedBy).toEqual([]);
  });

  it("can add a user to likedBy", async () => {
    const comment = new Comment({
      post_id: postId,
      text: "test",
      author: userId
    });
    await comment.save();
    comment.likedBy.push(userId);
    await comment.save();
    const saved = await Comment.findOne();
    expect(saved.likedBy.length).toBe(1);
    expect(saved.likedBy[0].toString()).toEqual(userId.toString());
  });
  it("retrieves multiple comments", async () => {
    await Comment.create({
      post_id: postId,
      text: "comment one",
      author: userId
    });
    await Comment.create({
      post_id: postId,
      text: "comment two",
      author: userId
    });
    const comments = await Comment.find().sort({ created_at: 1 });
    expect(comments.length).toBe(2);
    expect(comments[0].text).toBe("comment one");
    expect(comments[1].text).toBe("comment two");
  });
  it("stores valid ObjectId for post_id and author", () => {
    const comment = new Comment({
      post_id: postId,
      text: "valid id test",
      author: userId
    });
    expect(mongoose.Types.ObjectId.isValid(comment.post_id)).toBe(true);
    expect(mongoose.Types.ObjectId.isValid(comment.author)).toBe(true);
  });
})
