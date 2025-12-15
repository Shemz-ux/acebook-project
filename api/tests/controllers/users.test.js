const request = require("supertest");

const app = require("../../app");
const User = require("../../models/user");
const Post = require("../../models/post")

require("../mongodb_helper");

describe("/users", () => {
  beforeEach(async () => {
    await User.deleteMany({});
  });

  describe("POST when all required fields are provided", () => {
    test("the response code is 201", async () => {
      const response = await request(app)
        .post("/users")
        .send({
          first_name: "Poppy",
          last_name: "Smith",
          username: "poppysmith",
          dob: "1995-05-15",
          email: "poppy@email.com",
          password: "Password123"
        });

      expect(response.statusCode).toBe(201);
    });

    test("a user is created", async () => {
      await request(app)
        .post("/users")
        .send({
          first_name: "Scar",
          last_name: "Constt",
          username: "scarconstt",
          dob: "1990-01-01",
          email: "scarconstt@email.com",
          password: "Password123"
        });

      const users = await User.find();
      const newUser = users[users.length - 1];
      expect(newUser.email).toEqual("scarconstt@email.com");
      expect(newUser.first_name).toEqual("Scar");
      expect(newUser.username).toEqual("scarconstt");
    });
  });

  describe("POST, when password is missing", () => {
    test("response code is 400", async () => {
      const response = await request(app)
        .post("/users")
        .send({ email: "skye@email.com" });

      expect(response.statusCode).toBe(400);
    });

    test("does not create a user", async () => {
      await request(app).post("/users").send({ email: "skye@email.com" });

      const users = await User.find();
      expect(users.length).toEqual(0);
    });
  });

  describe("POST, when email is missing", () => {
    test("response code is 400", async () => {
      const response = await request(app)
        .post("/users")
        .send({ password: "Password123" });

      expect(response.statusCode).toBe(400);
    });

    test("does not create a user", async () => {
      await request(app).post("/users").send({ password: "Password123" });

      const users = await User.find();
      expect(users.length).toEqual(0);
    });
  });

  describe("Managing friends requests", () => {
    test("send friend request", async () => {
      const receiverUser = new User({
        first_name: "Poppy",
        last_name: "Smith",
        username: "poppysmith",
        dob: "1995-05-15",
        email: "poppy@email.com",
        password: "Password123"
      });
      const senderUser = new User({
        first_name: "Scar",
        last_name: "Constt",
        username: "scarconstt",
        dob: "1990-01-01",
        email: "scarconstt@email.com",
        password: "Password123"
      });

      await receiverUser.save();
      await senderUser.save();

      const { generateToken } = require("../../lib/token");
      const token = generateToken(senderUser._id);

      const response = await request(app)
        .post(`/users/${receiverUser._id}/friend-requests`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          sender_id: senderUser._id,
          username: senderUser.username,
          timestamp: Date.now()
        });

      expect(response.statusCode).toBe(200);

      const updatedReceiverUser = await User.findById(receiverUser._id);
      expect(updatedReceiverUser.friend_requests_received).toHaveLength(1);

      // User who has sent friend request
      const updatedSenderUser = await User.findById(senderUser._id);
      expect(updatedSenderUser.friend_requests_sent).toHaveLength(1);
      const sentFriendRequest = updatedSenderUser.friend_requests_sent[0];
      expect(String(sentFriendRequest.receiverId)).toEqual(String(receiverUser._id));
      expect(sentFriendRequest.username).toEqual("poppysmith");
      expect(sentFriendRequest.timestamp).toBeDefined();
      expect(typeof sentFriendRequest.timestamp).toBe("number");

      // User who has received friend request
      const receivedFriendRequest = updatedReceiverUser.friend_requests_received[0];
      expect(String(receivedFriendRequest.senderId)).toEqual(String(senderUser._id));
      expect(receivedFriendRequest.username).toEqual("scarconstt");
      expect(receivedFriendRequest.timestamp).toBeDefined();
      expect(typeof receivedFriendRequest.timestamp).toBe("number");
    })


    test("accept friend request", async () => {
      const receiverUser = new User({
        first_name: "Poppy",
        last_name: "Smith",
        username: "poppysmith",
        dob: "1995-05-15",
        email: "poppy@email.com",
        password: "Password123"
      });

      const senderUser = new User({
        first_name: "Scar",
        last_name: "Constt",
        username: "scarconstt",
        dob: "1990-01-01",
        email: "scarconstt@email.com",
        password: "Password123"
      });

      await receiverUser.save();
      await senderUser.save();

      const { generateToken } = require("../../lib/token");

      // We send a friend request from sender to receiver
      const senderToken = generateToken(senderUser._id);
      await request(app)
        .post(`/users/${receiverUser._id}/friend-requests`)
        .set("Authorization", `Bearer ${senderToken}`)
        .send({
          sender_id: senderUser._id,
          username: senderUser.username,
          timestamp: Date.now()
        });

      // Then receiver accepts the friend request
      const receiverToken = generateToken(receiverUser._id);
      const response = await request(app)
        .patch(`/users/${receiverUser._id}/friend-requests/${senderUser._id}/accept`)
        .set("Authorization", `Bearer ${receiverToken}`);

      expect(response.statusCode).toBe(200);

      // Verify receiver's friend_requests_received is now empty and sender is in friends
      const updatedReceiverUser = await User.findById(receiverUser._id);
      expect(updatedReceiverUser.friend_requests_received).toHaveLength(0);
      expect(updatedReceiverUser.friends).toHaveLength(1);
      expect(String(updatedReceiverUser.friends[0])).toEqual(String(senderUser._id));

      // Verify sender's friend_requests_sent is now empty and receiver is in friends
      const updatedSenderUser = await User.findById(senderUser._id);
      expect(updatedSenderUser.friend_requests_sent).toHaveLength(0);
      expect(updatedSenderUser.friends).toHaveLength(1);
      expect(String(updatedSenderUser.friends[0])).toEqual(String(receiverUser._id));
    })

    test("decline friend request", async () => {
      const receiverUser = new User({
        first_name: "Poppy",
        last_name: "Smith",
        username: "poppysmith",
        dob: "1995-05-15",
        email: "poppy@email.com",
        password: "Password123"
      });

      const senderUser = new User({
        first_name: "Scar",
        last_name: "Constt",
        username: "scarconstt",
        dob: "1990-01-01",
        email: "scarconstt@email.com",
        password: "Password123"
      });

      await receiverUser.save();
      await senderUser.save();

      const {generateToken} = require("../../lib/token");

      // We send a friend request from sender to receiver
      const senderToken = generateToken(senderUser._id);
      await request(app)
        .post(`/users/${receiverUser._id}/friend-requests`)
        .set("Authorization", `Bearer ${senderToken}`)
        .send({
          sender_id: senderUser._id,
          username: senderUser.username,
          timestamp: Date.now()
        });

      // Then receiver declines the friend request
      const receiverToken = generateToken(receiverUser._id);
      const response = await request(app)
        .patch(`/users/${receiverUser._id}/friend-requests/${senderUser._id}/decline`)
        .set("Authorization", `Bearer ${receiverToken}`);

      expect(response.statusCode).toBe(200);

      // Verify receiver's friend_requests_received is now empty and sender is NOT in friends
      const updatedReceiverUser = await User.findById(receiverUser._id);
      expect(updatedReceiverUser.friend_requests_received).toHaveLength(0);
      expect(updatedReceiverUser.friends).toHaveLength(0);

      // Verify sender's friend_requests_sent is now empty and receiver is NOT in friends
      const updatedSenderUser = await User.findById(senderUser._id);
      expect(updatedSenderUser.friend_requests_sent).toHaveLength(0);
      expect(updatedSenderUser.friends).toHaveLength(0);
    })

    test("Remove friend", async () =>{
      const receiverUser = new User({
        first_name: "Poppy",
        last_name: "Smith",
        username: "poppysmith",
        dob: "1995-05-15",
        email: "poppy@email.com",
        password: "Password123"
      });

      const senderUser = new User({
        first_name: "Scar",
        last_name: "Constt",
        username: "scarconstt",
        dob: "1990-01-01",
        email: "scarconstt@email.com",
        password: "Password123"
      });

      await receiverUser.save();
      await senderUser.save();

      const {generateToken} = require("../../lib/token");

      const senderToken = generateToken(senderUser._id);
      const receiverToken = generateToken(receiverUser._id);

      // Send friend request
      await request(app)
        .post(`/users/${receiverUser._id}/friend-requests`)
        .set("Authorization", `Bearer ${senderToken}`)
        .send({
          sender_id: senderUser._id,
          username: senderUser.username,
          timestamp: Date.now()
        });

      // Accept friend request
      await request(app)
        .patch(`/users/${receiverUser._id}/friend-requests/${senderUser._id}/accept`)
        .set("Authorization", `Bearer ${receiverToken}`);

      // Remove friend
      const response = await request(app)
        .delete(`/users/${receiverUser._id}/friends/remove/${senderUser._id}`)
        .set("Authorization", `Bearer ${receiverToken}`);

      expect(response.statusCode).toBe(200);

      const receiverUpdatedUser = await User.findById(receiverUser._id);
      expect(receiverUpdatedUser.friends).toHaveLength(0);

      const senderUpdatedUser = await User.findById(senderUser._id);
      expect(senderUpdatedUser.friends).toHaveLength(0);
    })

    test("Get all friends", async () => {
      const receiverUser = new User({
        first_name: "Poppy",
        last_name: "Smith",
        username: "poppysmith",
        dob: "1995-05-15",
        email: "poppy@email.com",
        password: "Password123"
      });

      const senderUser = new User({
        first_name: "Scar",
        last_name: "Constt",
        username: "scarconstt",
        dob: "1990-01-01",
        email: "scarconstt@email.com",
        password: "Password123"
      });

      await receiverUser.save();
      await senderUser.save();

      const {generateToken} = require("../../lib/token");

      const senderToken = generateToken(senderUser._id);
      const receiverToken = generateToken(receiverUser._id);

      // Send friend request
      await request(app)
        .post(`/users/${receiverUser._id}/friend-requests`)
        .set("Authorization", `Bearer ${senderToken}`)
        .send({
          sender_id: senderUser._id,
          username: senderUser.username,
          timestamp: Date.now()
        });

      // Accept friend request
      await request(app)
        .patch(`/users/${receiverUser._id}/friend-requests/${senderUser._id}/accept`)
        .set("Authorization", `Bearer ${receiverToken}`);

      // Get all friends for receiver
      const response = await request(app)
        .get(`/users/${receiverUser._id}/friends`)
        .set("Authorization", `Bearer ${receiverToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.friends).toHaveLength(1);
      expect(String(response.body.friends[0]._id)).toEqual(String(senderUser._id));
      expect(response.body.friends[0].username).toEqual(senderUser.username);
      expect(response.body.friends[0].first_name).toEqual(senderUser.first_name);
      expect(response.body.friends[0].last_name).toEqual(senderUser.last_name);
      expect(response.body.friends[0].dob).toEqual(senderUser.dob);
      expect(response.body.friends[0].email).toEqual(senderUser.email);

      // Get all friends for sender
      const senderResponse = await request(app)
        .get(`/users/${senderUser._id}/friends`)
        .set("Authorization", `Bearer ${senderToken}`);

      expect(senderResponse.statusCode).toBe(200);
      expect(senderResponse.body.friends).toHaveLength(1);
      expect(String(senderResponse.body.friends[0]._id)).toEqual(String(receiverUser._id));
      expect(senderResponse.body.friends[0].username).toEqual(receiverUser.username);
      expect(senderResponse.body.friends[0].first_name).toEqual(receiverUser.first_name);
      expect(senderResponse.body.friends[0].last_name).toEqual(receiverUser.last_name);
      expect(senderResponse.body.friends[0].dob).toEqual(receiverUser.dob);
      expect(senderResponse.body.friends[0].email).toEqual(receiverUser.email);
    })
  })

  describe("Robustness test friend request manager", () => {
    test("Cannot send friend request to yourself", async () => {
      const receiverUser = new User({
        first_name: "Poppy",
        last_name: "Smith",
        username: "poppysmith",
        dob: "1995-05-15",
        email: "poppy@email.com",
        password: "Password123"
      });

      const senderUser = receiverUser;

      await receiverUser.save();
      await senderUser.save();

      const {generateToken} = require("../../lib/token");
      const senderToken = generateToken(senderUser._id);

      // Try to send friend request to yourself
      const response = await request(app)
        .post(`/users/${receiverUser._id}/friend-requests`)
        .set("Authorization", `Bearer ${senderToken}`)
        .send({
          sender_id: senderUser._id,
          username: senderUser.username,
          timestamp: Date.now()
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("You cannot send a friend request to yourself");
    })

    test("Cannot send friend request to an existing friend", async () =>{
      const receiverUser = new User({
        first_name: "Poppy",
        last_name: "Smith",
        username: "poppysmith",
        dob: "1995-05-15",
        email: "poppy@email.com",
        password: "Password123"
      });

      const senderUser = new User({
        first_name: "Scar",
        last_name: "Constt",
        username: "scarconstt",
        dob: "1990-01-01",
        email: "scarconstt@email.com",
        password: "Password123"
      });

      await receiverUser.save();
      await senderUser.save();

      const {generateToken} = require("../../lib/token");
      const senderToken = generateToken(senderUser._id);
      const receiverToken = generateToken(receiverUser._id);

      // Send friend request
      await request(app)
        .post(`/users/${receiverUser._id}/friend-requests`)
        .set("Authorization", `Bearer ${senderToken}`)
        .send({
          sender_id: senderUser._id,
          username: senderUser.username,
          timestamp: Date.now()
        });

      // Accept friend request
      await request(app)
        .patch(`/users/${receiverUser._id}/friend-requests/${senderUser._id}/accept`)
        .set("Authorization", `Bearer ${receiverToken}`);

      // Try to send friend request again
      const response = await request(app)
        .post(`/users/${receiverUser._id}/friend-requests`)
        .set("Authorization", `Bearer ${senderToken}`)
        .send({
          sender_id: senderUser._id,
          username: senderUser.username,
          timestamp: Date.now()
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.message).toBe("You are already friends with this user");
    })

    test("Cannot send a friend request to a non existing user", async () => {
      const senderUser = new User({
        first_name: "Scar",
        last_name: "Constt",
        username: "scarconstt",
        dob: "1990-01-01",
        email: "scarconstt@email.com",
        password: "Password123"
      });

      await senderUser.save();

      const {generateToken} = require("../../lib/token");
      const mongoose = require("mongoose");
      const senderToken = generateToken(senderUser._id);

      // Create a fake/non-existing user ID
      const fakeUserId = new mongoose.Types.ObjectId();

      // Trying to send friend request to non existing user
      const response = await request(app)
        .post(`/users/${fakeUserId}/friend-requests`)
        .set("Authorization", `Bearer ${senderToken}`)
        .send({
          sender_id: senderUser._id,
          username: senderUser.username,
          timestamp: Date.now()
        });

      expect(response.statusCode).toBe(404);
      expect(response.body.message).toBe("User not found");
    })
  })

  describe("Get friend requests", () => {
    test("Get all friend requests received", async () => {
      const receiverUser = new User({
        first_name: "Poppy",
        last_name: "Smith",
        username: "poppysmith",
        dob: "1995-05-15",
        email: "poppy@email.com",
        password: "Password123"
      });

      const senderUser = new User({
        first_name: "Scar",
        last_name: "Constt",
        username: "scarconstt",
        dob: "1990-01-01",
        email: "scarconstt@email.com",
        password: "Password123"
      });

      await receiverUser.save();
      await senderUser.save();

      const {generateToken} = require("../../lib/token");
      const senderToken = generateToken(senderUser._id);
      const receiverToken = generateToken(receiverUser._id);

      // Send friend request
      await request(app)
        .post(`/users/${receiverUser._id}/friend-requests`)
        .set("Authorization", `Bearer ${senderToken}`)
        .send({
          sender_id: senderUser._id,
          username: senderUser.username,
          timestamp: Date.now()
        });

      // Get friend requests received
      const response = await request(app)
        .get(`/users/${receiverUser._id}/friend-requests/received`)
        .set("Authorization", `Bearer ${receiverToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.friendRequests).toHaveLength(1);
      expect(String(response.body.friendRequests[0].senderId._id)).toEqual(String(senderUser._id));
      expect(response.body.friendRequests[0].username).toEqual(senderUser.username);
      expect(response.body.friendRequests[0].senderId.first_name).toEqual(senderUser.first_name);
      expect(response.body.friendRequests[0].senderId.last_name).toEqual(senderUser.last_name);
    })

    test("Get all friend requests sent", async () => {
    const receiverUser = new User({
      first_name: "Poppy",
      last_name: "Smith",
      username: "poppysmith",
      dob: "1995-05-15",
      email: "poppy@email.com",
      password: "Password123"
    });

    const senderUser = new User({
      first_name: "Scar",
      last_name: "Constt",
      username: "scarconstt",
      dob: "1990-01-01",
      email: "scarconstt@email.com",
      password: "Password123"
    });

    await receiverUser.save();
    await senderUser.save();

    const {generateToken} = require("../../lib/token");
    const senderToken = generateToken(senderUser._id);

    // Send friend request
    await request(app)
      .post(`/users/${receiverUser._id}/friend-requests`)
      .set("Authorization", `Bearer ${senderToken}`)
      .send({
        sender_id: senderUser._id,
        username: senderUser.username,
        timestamp: Date.now()
      });

    // Get friend requests sent
    const response = await request(app)
      .get(`/users/${senderUser._id}/friend-requests/sent`)
      .set("Authorization", `Bearer ${senderToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.friendRequests).toHaveLength(1);
    expect(String(response.body.friendRequests[0].receiverId._id)).toEqual(String(receiverUser._id));
    expect(response.body.friendRequests[0].username).toEqual(receiverUser.username);
    expect(response.body.friendRequests[0].receiverId.first_name).toEqual(receiverUser.first_name);
    expect(response.body.friendRequests[0].receiverId.last_name).toEqual(receiverUser.last_name);
    })

    test("Cannot access another user's friend requests received", async () => {
      const receiverUser = new User({
        first_name: "Poppy",
        last_name: "Smith",
        username: "poppysmith",
        dob: "1995-05-15",
        email: "poppy@email.com",
        password: "Password123"
      });

      const senderUser = new User({
        first_name: "Scar",
        last_name: "Constt",
        username: "scarconstt",
        dob: "1990-01-01",
        email: "scarconstt@email.com",
        password: "Password123"
      });

      await receiverUser.save();
      await senderUser.save();

      const {generateToken} = require("../../lib/token");
      const senderToken = generateToken(senderUser._id);

      // Try to access receiver's friend requests with sender's token
      const response = await request(app)
        .get(`/users/${receiverUser._id}/friend-requests/received`)
        .set("Authorization", `Bearer ${senderToken}`);

      expect(response.statusCode).toBe(403);
      expect(response.body.message).toBe("You can only view your own friend requests");
    })
  })

  describe("Robustness test friend request manager", () => {
    test("Cannot send friend request to yourself", async () => {
    const receiverUser = new User({
      first_name: "Poppy",
      last_name: "Smith",
      username: "poppysmith",
      dob: "1995-05-15",
      email: "poppy@email.com",
      password: "Password123"
    });

    const senderUser = receiverUser;

    await receiverUser.save();
    await senderUser.save();

    const {generateToken} = require("../../lib/token");
    const senderToken = generateToken(senderUser._id);

    // Try to send friend request to yourself
    const response = await request(app)
      .post(`/users/${receiverUser._id}/friend-requests`)
      .set("Authorization", `Bearer ${senderToken}`)
      .send({
        sender_id: senderUser._id,
        username: senderUser.username,
        timestamp: Date.now()
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("You cannot send a friend request to yourself");
  })

  test("Cannot send friend request to an existing friend", async () =>{
    const receiverUser = new User({
      first_name: "Poppy",
      last_name: "Smith",
      username: "poppysmith",
      dob: "1995-05-15",
      email: "poppy@email.com",
      password: "Password123"
    });

    const senderUser = new User({
      first_name: "Scar",
      last_name: "Constt",
      username: "scarconstt",
      dob: "1990-01-01",
      email: "scarconstt@email.com",
      password: "Password123"
    });

    await receiverUser.save();
    await senderUser.save();

    const {generateToken} = require("../../lib/token");
    const senderToken = generateToken(senderUser._id);
    const receiverToken = generateToken(receiverUser._id);

    // Send friend request
    await request(app)
      .post(`/users/${receiverUser._id}/friend-requests`)
      .set("Authorization", `Bearer ${senderToken}`)
      .send({
        sender_id: senderUser._id,
        username: senderUser.username,
        timestamp: Date.now()
      });

    // Accept friend request
    await request(app)
      .patch(`/users/${receiverUser._id}/friend-requests/${senderUser._id}/accept`)
      .set("Authorization", `Bearer ${receiverToken}`);

    // Try to send friend request again
    const response = await request(app)
      .post(`/users/${receiverUser._id}/friend-requests`)
      .set("Authorization", `Bearer ${senderToken}`)
      .send({
        sender_id: senderUser._id,
        username: senderUser.username,
        timestamp: Date.now()
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe("You are already friends with this user");
  })

  test("Cannot send a friend request to a non existing user", async () => {
    const senderUser = new User({
      first_name: "Scar",
      last_name: "Constt",
      username: "scarconstt",
      dob: "1990-01-01",
      email: "scarconstt@email.com",
      password: "Password123"
    });
    await senderUser.save();
    const { generateToken } = require("../../lib/token");
    const mongoose = require("mongoose");
    const senderToken = generateToken(senderUser._id);
    const fakeUserId = new mongoose.Types.ObjectId();
    const response = await request(app)
      .post(`/users/${fakeUserId}/friend-requests`)
      .set("Authorization", `Bearer ${senderToken}`)
      .send({
        sender_id: senderUser._id,
        username: senderUser.username,
        timestamp: Date.now()
      });
    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe("User not found");
  });
  test("User can cancel a sent friend request", async () => {
      const receiverUser = new User({
        first_name: "Poppy",
        last_name: "Smith",
        username: "poppysmith",
        dob: "1995-05-15",
        email: "poppy@email.com",
        password: "Password123"
      });
      const senderUser = new User({
        first_name: "Scar",
        last_name: "Constt",
        username: "scarconstt",
        dob: "1990-01-01",
        email: "scarconstt@email.com",
        password: "Password123"
      });
      await receiverUser.save();
      await senderUser.save();
      const { generateToken } = require("../../lib/token");
      const senderToken = generateToken(senderUser._id);
      await request(app)
        .post(`/users/${receiverUser._id}/friend-requests`)
        .set("Authorization", `Bearer ${senderToken}`)
        .send({
      });
      const response = await request(app)
        .patch(`/users/${senderUser._id}/friend-requests/${receiverUser._id}/cancel`)
        .set("Authorization", `Bearer ${senderToken}`);
      expect(response.statusCode).toBe(200);
      expect(response.body.message).toBe("Friend request cancelled")
      const updatedSender = await User.findById(senderUser._id);
      const updatedReceiver = await User.findById(receiverUser._id);
      expect(updatedSender.friend_requests_sent).toHaveLength(0);
      expect(updatedReceiver.friend_requests_received).toHaveLength(0);
    });

    test("Cannot cancel a friend request that does not exist", async () => {
      const senderUser = new User({
        first_name: "Scar",
        last_name: "Constt",
        username: "scarconstt",
        dob: "1990-01-01",
        email: "scarconstt@email.com",
        password: "Password123"
      });
      const receiverUser = new User({
        first_name: "Poppy",
        last_name: "Smith",
        username: "poppysmith",
        dob: "1995-05-15",
        email: "poppy@email.com",
        password: "Password123"
      });
      await senderUser.save();
      await receiverUser.save();
      const { generateToken } = require("../../lib/token");
      const senderToken = generateToken(senderUser._id);
      const response = await request(app)
        .patch(`/users/${senderUser._id}/friend-requests/${receiverUser._id}/cancel`)
        .set("Authorization", `Bearer ${senderToken}`);
      expect(response.statusCode).toBe(200);
      expect(response.body.message).toEqual("Friend request cancelled");
      const updatedSender = await User.findById(senderUser._id);
      const updatedReceiver = await User.findById(receiverUser._id);
      expect(updatedSender.friend_requests_sent).toHaveLength(0);
      expect(updatedReceiver.friend_requests_received).toHaveLength(0);
    });
  })

  describe("Password hash encrypts password", () => {
    test("When a user is created password is encrypted", async () => {
      await request(app)
        .post("/users")
        .send({
          first_name: "Scar",
          last_name: "Constt",
          username: "scarconstt",
          dob: "1990-01-01",
          email: "scarconstt@email.com",
          password: "Password123"
        });
      const users = await User.find();
      const newUser = users[users.length - 1];
      const bcrypt = require("bcrypt");
      const isMatch = await bcrypt.compare("Password123", newUser.password);
      expect(newUser.email).toEqual("scarconstt@email.com");
      expect(newUser.first_name).toEqual("Scar");
      expect(newUser.username).toEqual("scarconstt");
      expect(isMatch).toEqual(true);
    });
  });

  describe("DELETE /users/:id (delete account)", () => {
    test("User can delete their own account", async () => {
      const user = new User({
        first_name: "Poppy",
        last_name: "Smith",
        username: "poppysmith",
        dob: "1995-05-15",
        email: "poppy@email.com",
        password: "Password123"
      });
      await user.save();
      const { generateToken } = require("../../lib/token");
      const token = generateToken(user._id);
      const response = await request(app)
        .delete(`/users/${user._id}`)
        .set("Authorization", `Bearer ${token}`);
      expect(response.statusCode).toBe(200);
      expect(response.body.message).toBe("Account deleted successfully");
      const deletedUser = await User.findById(user._id);
      expect(deletedUser).toBeNull();
    });

    test("User cannot delete another user's account", async () => {
      const user1 = new User({
        first_name: "Poppy",
        last_name: "Smith",
        username: "poppysmith",
        dob: "1995-05-15",
        email: "poppy@email.com",
        password: "Password123"
      });
      const user2 = new User({
        first_name: "Scar",
        last_name: "Constt",
        username: "scarconstt",
        dob: "1990-01-01",
        email: "scar@email.com",
        password: "Password123"
      });
      await user1.save();
      await user2.save();
      const { generateToken } = require("../../lib/token");
      const token = generateToken(user1._id); // user1 tries deleting user2
      const response = await request(app)
        .delete(`/users/${user2._id}`)
        .set("Authorization", `Bearer ${token}`);
      expect(response.statusCode).toBe(403);
      expect(response.body.message).toBe("Unauthorized");
      const stillExists = await User.findById(user2._id);
      expect(stillExists).not.toBeNull();
    });

    test("Returns 404 if user does not exist", async () => {
      const { generateToken } = require("../../lib/token");
      const mongoose = require("mongoose");
      const fakeId = new mongoose.Types.ObjectId();
      const token = generateToken(fakeId);
      const response = await request(app)
        .delete(`/users/${fakeId}`)
        .set("Authorization", `Bearer ${token}`);
      expect(response.statusCode).toBe(404);
      expect(response.body.message).toBe("User not found");
    });
  });
});
