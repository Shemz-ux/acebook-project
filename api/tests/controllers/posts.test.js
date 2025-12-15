const request = require("supertest");
const JWT = require("jsonwebtoken");
const mongoose = require("mongoose")

const app = require("../../app");
const Post = require("../../models/post");
const User = require("../../models/user");

require("../mongodb_helper");

const secret = process.env.JWT_SECRET;

const validUserData = {
  first_name: "John",
  last_name: "Doe",
  username: "johndoe",
  dob: "1990-01-01",
  email: "someone@example.com",
  password: "Password123",
};

function createToken(userId) {
  return JWT.sign(
    {
      sub: userId,
      iat: Math.floor(Date.now() / 1000) - 60,
      exp: Math.floor(Date.now() / 1000) + 600,
    },
    secret
  );
}

describe("/posts", () => {
  let user;
  let token;
  beforeEach(async () => {
    await User.deleteMany({})
    await Post.deleteMany({})
    user = new User(validUserData)
    await user.save();
    token = createToken(user.id);
  });

  describe("POST /posts", () => {
    it("creates a post when valid", async () => {
      const response = await request(app)
        .post("/posts")
        .set("Authorization", `Bearer ${token}`)
        .send({
          caption: "Test post",
          image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Example_image.svg/600px-Example_image.svg.png"
        });
      expect(response.status).toEqual(201);
      expect(response.body.message).toEqual("Post created");
      expect(response.body.token).toBeDefined();
      const posts = await Post.find();
      expect(posts.length).toEqual(1);
      expect(posts[0].caption).toEqual("Test post")
    });

    it("rejects missing caption", async () => {
      const response = await request(app)
        .post("/posts")
        .set("Authorization", `Bearer ${token}`)
        .send({ image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Example_image.svg/600px-Example_image.svg.png" });
      expect(response.status).toEqual(400);
    });

    it("rejects invalid image URL", async () => {
      const response = await request(app)
        .post("/posts")
        .set("Authorization", `Bearer ${token}`)
        .send({
          caption: "Test post",
          image: "not-a-url",
        });
      expect(response.status).toEqual(400);
    });

    it("returns 401 if token missing", async () => {
      const response = await request(app)
        .post("/posts")
        .send({ caption: "test post", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Example_image.svg/600px-Example_image.svg.png" });
      expect(response.status).toEqual(401);
    });
  });

  describe("GET /posts", () => {
    it("returns all posts", async () => {
      await new Post({
        caption: "Test post 1",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Example_image.svg/600px-Example_image.svg.png",
        createdBy: user._id,
      }).save();
      await new Post({
        caption: "Test post 2",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Example_image.svg/600px-Example_image.svg.png",
        createdBy: user._id,
      }).save();
      const response = await request(app)
        .get("/posts")
        .set("Authorization", `Bearer ${token}`);
      expect(response.status).toEqual(200);
      expect(response.body.posts.length).toEqual(2);
      expect(response.body.posts[0]).toHaveProperty("caption");
    });

    it("returns 401 when token missing", async () => {
      const response = await request(app).get("/posts");
      expect(response.status).toEqual(401);
    });
  });
  describe("GET /posts/user/:id", () => {
    it("returns posts only from that user", async () => {
      await new Post({
        caption: "Test post",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Example_image.svg/600px-Example_image.svg.png",
        createdBy: user._id,
      }).save();
      const response = await request(app)
        .get(`/posts/user/${user._id}`)
        .set("Authorization", `Bearer ${token}`);
      expect(response.status).toEqual(200);
      expect(response.body.posts.length).toEqual(1);
      expect(response.body.posts[0].caption).toEqual("Test post");
    });
  });
  describe("PUT /posts/:id/like", () => {
    it("increments likes and adds user to likedBy", async () => {
      const post = await new Post({
        caption: "Test post",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Example_image.svg/600px-Example_image.svg.png",
        createdBy: user._id,
      }).save();
      const response = await request(app)
        .put(`/posts/${post._id}/like`)
        .set("Authorization", `Bearer ${token}`);
      expect(response.status).toEqual(200);
      expect(response.body.post.likes).toEqual(1);
      expect(response.body.post.likedBy).toContain(user._id.toString());
      expect(response.body.token).toBeDefined();
    });

    it("returns 404 for invalid post", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .put(`/posts/${fakeId}/like`)
        .set("Authorization", `Bearer ${token}`);
      expect(response.status).toEqual(404);
    });
  });
  describe("PUT /posts/:id/unlike", () => {
    it("decrements likes and removes user from likedBy", async () => {
      const post = await new Post({
        caption: "Test post",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Example_image.svg/600px-Example_image.svg.png",
        createdBy: user._id,
        likes: 1,
        likedBy: [user._id],
      }).save();
      const response = await request(app)
        .put(`/posts/${post._id}/unlike`)
        .set("Authorization", `Bearer ${token}`);
      expect(response.status).toEqual(200);
      expect(response.body.post.likes).toEqual(0);
      expect(response.body.post.likedBy).not.toContain(user._id.toString());
      expect(response.body.token).toBeDefined();
    });

    it("returns 404 for invalid post", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .put(`/posts/${fakeId}/unlike`)
        .set("Authorization", `Bearer ${token}`);
      expect(response.status).toEqual(404);
    });
  });

  describe("DELETE /posts/:id", () => {
    it("deletes a post when the user is the creator", async () => {
      const post = await new Post({
        caption: "Test delete",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Example_image.svg/600px-Example_image.svg.png",
        createdBy: user._id
      }).save();
      const response = await request(app)
        .delete(`/posts/${post._id}`)
        .set("Authorization", `Bearer ${token}`);
      expect(response.status).toEqual(200);
      expect(response.body.message).toEqual("Post deleted");
      const posts = await Post.find();
      expect(posts.length).toEqual(0);
    });

    it("prevents deleting a post you did not create", async () => {
      const otherUser = await User.create({
        first_name: "Jane",
        last_name: "Smith",
        username: "janesmith",
        dob: "1990-01-01",
        email: "other@example.com",
        password: "Password123",
      });
      const otherToken = createToken(otherUser._id);
      const post = await Post.create({
        caption: "Test post",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Example_image.svg/600px-Example_image.svg.png",
        createdBy: user._id
      });
      const response = await request(app)
        .delete(`/posts/${post._id}`)
        .set("Authorization", `Bearer ${otherToken}`);
      expect(response.status).toEqual(403);
      expect(response.body.message).toEqual("Unauthorized");
      const posts = await Post.find();
      expect(posts.length).toEqual(1);
    });

    it("returns 404 for non-existent post", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .delete(`/posts/${fakeId}`)
        .set("Authorization", `Bearer ${token}`);
      expect(response.status).toEqual(404);
      expect(response.body.message).toEqual("Post not found");
    });

    it("returns 401 when no token is provided", async () => {
      const post = await Post.create({
        caption: "Test post",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Example_image.svg/600px-Example_image.svg.png",
        createdBy: user._id,
      });
      const response = await request(app).delete(`/posts/${post._id}`);
      expect(response.status).toEqual(401);
    });
  });
});
