require("../mongodb_helper");
const mongoose = require("mongoose");
const userId = new mongoose.Types.ObjectId();

const Post = require("../../models/post");

describe("Post model", () => {
  beforeEach(async () => {
    await Post.deleteMany({});
  });

  it("has caption, image, likes, likedBy, comments, created_at, createdBy", () => {
    const post = new Post({
      caption: "test caption",
      image: "test image",
      createdBy: userId
    });
    expect(post.caption).toEqual("test caption");
    expect(post.image).toEqual("test image");
    expect(post.likes).toEqual(0);
    expect(post.likedBy).toEqual([]);
    expect(post.comments).toEqual(0);
    expect(post.created_at).toBeDefined();
    expect(post.createdBy.toString()).toEqual(userId.toString());
  });

  if("required caption, image, and createdBy", () => {
    const post = new Post ({})
    const error = post.validateSync();
    expect(error.errors.caption).toBeDefined();
    expect(error.errors.image).toBeDefined();
    expect(error.errors.createdBy).toBeDefined();
  })

  it("can render empty list of posts", async () => {
    const posts = await Post.find();
    expect(posts).toEqual([])
  });

  it("can save a post", async () => {
    const post = new Post({
      caption: "post1",
      image: "image1",
      createdBy: userId
    });
    await post.save();
    const posts = await Post.find();
    expect(posts[0].caption).toEqual("post1");
    expect(posts[0].image).toEqual("image1");
    expect(posts[0].likes).toEqual(0);
    expect(posts[0].likedBy).toEqual([]);
    expect(posts[0].comments).toEqual(0);
    expect(posts[0].created_at).toBeDefined();
    expect(posts[0].createdBy.toString()).toEqual(userId.toString());
  });

  it("can list multiple posts", async () => {
    const post1 = new Post({
      caption: "post1",
      image: "image1",
      createdBy: userId
    });
    const post2 = new Post({
      caption: "post2",
      image: "image2",
      createdBy: userId
    });
    await post1.save()
    await post2.save()
    const posts = await Post.find()
    expect(posts[0].caption).toEqual("post1");
    expect(posts[0].image).toEqual("image1");
    expect(posts[0].likes).toEqual(0);
    expect(posts[0].likedBy).toEqual([]);
    expect(posts[0].comments).toEqual(0);
    expect(posts[0].created_at).toBeDefined();
    expect(posts[0].createdBy.toString()).toEqual(userId.toString());
    expect(posts[1].caption).toEqual("post2");
    expect(posts[1].image).toEqual("image2");
    expect(posts[1].likes).toEqual(0);
    expect(posts[1].likedBy).toEqual([]);
    expect(posts[1].comments).toEqual(0);
    expect(posts[1].created_at).toBeDefined();
    expect(posts[1].createdBy.toString()).toEqual(userId.toString());
  });


  it('can add a user ID to likedBy', async () => {
    const post = new Post({
      caption: "testpost",
      image: "testurl",
      createdBy: userId
    });
    await post.save();
    post.likedBy.push(userId);
    await post.save();
    const posts = await Post.find()
    expect(posts[0].likedBy.length).toEqual(1);
    expect(posts[0].likedBy[0].toString()).toEqual(userId.toString());
  });

  if ("increments likes when likedBy changes", async () => {
    const post = new Post({
      caption: "testpost",
      image: "testurl",
      createdBy: userId
    });
    await post.save();
    post.likedBy.push(userId);
    post.likes = post.likedBy.length
    await post.save();
    const saved = await Post.findOne();
    expect(saved.likes).toEqual(1)
  });

  it("starts comments at 0 and allows increment", async () => {
    const post = new Post({
      caption: "testpost",
      image: "testurl",
      createdBy: userId
    });
    await post.save();
    post.comments ++
    await post.save();
    const saved = await Post.findOne();
    expect(saved.comments).toEqual(1)
  });
});
