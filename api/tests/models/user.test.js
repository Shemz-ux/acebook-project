require("../mongodb_helper");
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
    password: "password",
  };

  it("has the valid attributes when created", () => {
    const user = new User(validUserData);
    expect(user.email).toEqual("someone@example.com");
    expect(user.password).toEqual("password");
    expect(user.first_name).toEqual("John");
    expect(user.last_name).toEqual("Doe");
    expect(user.username).toEqual("johndoe");
    expect(user.dob).toEqual("1990-01-01");
    expect(user.friends).toEqual([]);
    expect(user.friend_requests).toEqual([]);
    expect(user.profile_picture).toBeUndefined();
  });

  it("can save a user", async () => {
    const user = new User(validUserData);

    await user.save();
    const users = await User.find();

    expect(users[0].first_name).toEqual("John");
    expect(users[0].last_name).toEqual("Doe");
    expect(users[0].username).toEqual("johndoe");
    expect(users[0].dob).toEqual("1990-01-01");
    expect(users[0].email).toEqual("someone@example.com");
    expect(users[0].password).toEqual("password");
    expect(users[0].created_at).toBeDefined();
    expect(users[0].created_at).toBeInstanceOf(Date);
  });
});
