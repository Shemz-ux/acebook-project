const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  first_name : { type: String, required: true},
  last_name : { type: String, required: true},
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: [3, "Username must be at least 3 characters long"]
  },
  dob : { type: String, required: true},
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/,
      "Please enter a valid email address"
    ]
  },
  password: {
    type: String,
    required: true,
   minlength: [8, "Password must be at least 8 characters"],
   validate: {
     validator: function (value) {
       return /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/.test(value)
     },
     message: "Password must contain at least one uppercase letter, one lowercase letter and one number"
   }
  },
  profile_picture: { type: String, required: false },
  bio: { type: String, required: false },
  friends: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  friend_requests_received: [{
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    username: { type: String },
    timestamp: { type: Number }
  }],
  friend_requests_sent: [{
    receiverId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    username: { type: String },
    timestamp: { type: Number }
  }],
  created_at: { type: Date, default: Date.now },
  resetToken: {type: String},
  resetTokenExpire: {type: Date}
});

const User = mongoose.model("User", UserSchema);

module.exports = User;
