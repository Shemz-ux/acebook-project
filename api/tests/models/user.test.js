require("../mongodb_helper");
const mongoose = require("mongoose")
const User = require("../../models/user");

describe("User model", () => {
  beforeEach(async () => {
    await User.deleteMany({});
  });

  const validUserData = {
    first_name: "John",
    last_name: "Doe",
    username: "johndoe",
    dob: "1990-01-01",
    email: "someone@example.com",
    password: "Password123",
  };

  it("has the valid attributes when created", () => {
    const user = new User(validUserData);
    expect(user.email).toEqual("someone@example.com");
    expect(user.password).toEqual("Password123");
    expect(user.first_name).toEqual("John");
    expect(user.last_name).toEqual("Doe");
    expect(user.username).toEqual("johndoe");
    expect(user.dob).toEqual("1990-01-01");
    expect(user.friends).toEqual([]);
    expect(user.friend_requests_received).toEqual([]);
    expect(user.friend_requests_sent).toEqual([])
    expect(user.profile_picture).toBeUndefined();
    expect(user.bio).toBeUndefined();
    expect(user.created_at).toBeDefined();
  });

  it("required all required fields", () => {
    const user = new User({})
    const error = user.validateSync();
    expect(error.errors.first_name).toBeDefined();
    expect(error.errors.last_name).toBeDefined();
    expect(error.errors.username).toBeDefined();
    expect(error.errors.dob).toBeDefined();
    expect(error.errors.email).toBeDefined();
    expect(error.errors.password).toBeDefined();
  });

  it("required a username at least 3 characters long", () => {
    const user = new User({ ...validUserData, username: "xy" });
    const error = user.validateSync();
    expect(error.errors.username).toBeDefined();
  })

  it("required a valid email", () => {
    const user = new User({...validUserData, email:"invalidformat"})
    const error = user.validateSync();
    expect(error.errors.email).toBeDefined()
  })

  it("requires password with minimum length 8, containing uppercase, lowercase, and a digit", () => {
    const user = new User({ ...validUserData, password: "bad" });
    const error = user.validateSync();
    expect(error.errors.password).toBeDefined();
  });

  it("can save a valid user", async () => {
    const user = new User(validUserData);
    await user.save();
    const users = await User.find();
    expect(users[0].first_name).toEqual("John");
    expect(users[0].last_name).toEqual("Doe");
    expect(users[0].username).toEqual("johndoe");
    expect(users[0].dob).toEqual("1990-01-01");
    expect(users[0].email).toEqual("someone@example.com");
    expect(users[0].password).toEqual("Password123");
    expect(users[0].created_at).toBeDefined();
    expect(users[0].created_at).toBeInstanceOf(Date);
  });

  it("allows adding friends", async () => {
    const user = new User(validUserData);
    await user.save();
    const anotherUser = new User({ ...validUserData, username: "anotheruser", email: "another@email.com" });
    await anotherUser.save();
    user.friends.push(anotherUser._id);
    await user.save()
    const updated = await User.findOne({ username: "johndoe" });
    expect(updated.friends.length).toEqual(1);
    expect(updated.friends[0].toString()).toEqual(anotherUser._id.toString())
  });

  it("can store received friend requests", async () => {
      const user = new User(validUserData);
      await user.save();
      user.friend_requests_received.push({
        senderId: new mongoose.Types.ObjectId(),
        username: "senderUser",
        timestamp: Date.now()
      });
      await user.save();
      const updated = await User.findOne({ username: "johndoe" });
      expect(updated.friend_requests_received.length).toEqual(1);
      expect(updated.friend_requests_received[0].username).toEqual("senderUser");
    });

  it("can store sent friend requests", async () => {
      const user = new User(validUserData);
      await user.save();
      user.friend_requests_sent.push({
        receiverId: new mongoose.Types.ObjectId(),
        username: "receiverUser",
        timestamp: Date.now()
      });
      await user.save();
      const updated = await User.findOne({ username: "johndoe" });
      expect(updated.friend_requests_sent.length).toEqual(1);
      expect(updated.friend_requests_sent[0].username).toEqual("receiverUser");
    });

  it("can save reset token fields", async () => {
      const user = new User(validUserData);
      user.resetToken = "randomtoken123";
      user.resetTokenExpire = new Date(Date.now() + 3600000);
      await user.save();
      const saved = await User.findOne({ username: "johndoe" });
      expect(saved.resetToken).toEqual("randomtoken123");
      expect(saved.resetTokenExpire).toBeInstanceOf(Date);
    });

});
