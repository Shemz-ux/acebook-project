const { get } = require("mongoose");
const User = require("../models/user");
const Post = require("../models/post")

async function index(req, res) {
  try {
    const user = await User.findById(req.user_id);
    if(!user){
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ user });

  } catch (err) {
    console.error(err)
    res.status(500).json({ message : "Unable to fetch user" })
  }
}

async function getUserById(req, res) {
  try {
    const requestedUserID = req.params.id;
    const user = await User.findById(requestedUserID).select('-password');
    if(!user){
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ user });
  } catch (err) {
    console.error(err)
    res.status(500).json({ message : "Unable to fetch user" })
  }
}

async function getUserByUsername(req, res) {
  try{
    const username = req.params.username;
    const user = await User.findOne({ username }).select('-password');
    if(!user){
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ user });
  } catch (err) {
    console.error(err)
    res.status(500).json({ message : "Unable to fetch user" })
  }
}

async function create(req, res) {
  const first_name = req.body.first_name;
  const last_name = req.body.last_name;
  const username = req.body.username;
  const dob = req.body.dob;
  const email = req.body.email;
  const password = req.body.password;

  //validation
  if (!first_name || !last_name || !username || !dob || !email || !password){
    return res.status(400).json({message: "Missing required user fields"})
  }

	const bcrypt = require('bcrypt'); //has functioning module
	const hashedPassword = await bcrypt.hash(password, 10); //10 is salt rounds - how many times to process the hashing algo

  const user = new User({ first_name, last_name, username, dob, email, password:hashedPassword });
  user
    .save()
    .then((user) => {
      console.log("User created, id:", user._id.toString());
      res.status(201).json({ message: "OK" });
    })
    .catch((err) => {
      console.error(err);
      if (err.code === 11000) {
        if (err.keyPattern.username) {
          return res.status(400).json({ message: "Username already taken" })
        }
        if (err.keyPattern.email) {
          return res.status(400).json({ message: "Email already taken" })
        }
      }
      res.status(400).json({ message: "Something went wrong" })
    });
}

async function deleteAccount(req, res) {
  try{
    const userID = req.params.id;
    if (userID !== req.user_id){
      return res.status(403).json({ message: "Unauthorized" });
    }
    await Post.deleteMany({ createdBy: userID })
    const user = await User.findByIdAndDelete(userID);
    if(!user) {
      return res.status(404).json({ message: "User not found" })
    }
    res.status(200).json({ message: "Account deleted successfully" });
  } catch (err) {
    console.error("Error deleting account:", err);
    res.status(500).json({ message: "Failed to delete account" });
  }
}

async function verifyPassword(req, res) {
  try {
    const { userId, currentPassword } = req.body;

    // Verify the requesting user matches the userId
    if (userId !== req.user_id) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const bcrypt = require('bcrypt');
    const isValid = await bcrypt.compare(currentPassword, user.password);

    res.status(200).json({ valid: isValid });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to verify password" });
  }
}

async function update(req, res){
  try{
    const userID = req.params.id;
    if (userID !== req.user_id){
      return res.status(403).json({ message: "Unauthorized" });
    }
    const dataToUpdate = req.body;

    // this ensures we only hash and update password if a new one is provided
    if (dataToUpdate.password && dataToUpdate.password.trim() !== "") {
      const bcrypt = require('bcrypt');
      dataToUpdate.password = await bcrypt.hash(dataToUpdate.password, 10);
    } else {
      // keeps existing password
      delete dataToUpdate.password;
    }

    const updatedUser = await User.findByIdAndUpdate(
      userID,
      dataToUpdate,
      { new: true });
    res.status(200).json({ message: "OK", user: updatedUser });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Something went wrong" });
  }
}

async function sendFriendRequest(req, res){
  try {
    // Sender should already be logged in so this ID should come from the token
    const senderID = req.user_id;
    // Receiver ID should come from the URL of the user i click on
    const receiverID = req.params.id;

    const senderUser = await User.findById(senderID);
    const receiverUser = await User.findById(receiverID);

    if (!receiverUser){
      return res.status(404).json({ message: "User not found" });
    }

    if (senderID === receiverID){
      return res.status(400).json({ message: "You cannot send a friend request to yourself" });
    }

    if (senderUser.friends.includes(receiverID)){
      return res.status(400).json({ message: "You are already friends with this user" });
    }
    // Adds the sender to the receivers friend_requests_received array
    const updateReceiverUser = await User.findByIdAndUpdate(
      receiverID,
      {
        $push: {
          friend_requests_received: {
            senderId: senderID,
            username: senderUser.username,
            timestamp: Date.now()
          }
        }
      },
      { new: true }
    );
    // Adds the receiver to the senders friend_requests_sent array
    const updateSenderUser = await User.findByIdAndUpdate(
      senderID,
      {
        $push: {
          friend_requests_sent: {
            receiverId: receiverID,
            username: receiverUser.username,
            timestamp: Date.now()
          }
        }
      },
      { new: true }
    );

    res.status(200).json({ message: "Friend request sent", receiverUser: updateReceiverUser, senderUser: updateSenderUser });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Something went wrong" });
  }
}

async function acceptFriendRequest(req, res){
  try {
    const receiverID = req.user_id;
    const senderID = req.params.senderId;

    console.log("Accept friend request - receiverID:", receiverID, "senderID:", senderID);

    // Add sender to the receivers friends array
    const updatedReceiverUser = await User.findByIdAndUpdate(
      receiverID,
      {
        $pull: { friend_requests_received: { senderId: senderID } },
        $push: { friends: senderID }
      },
      { new: true }
    );

    // Add receiver to the senders friends array
    const updatedSenderUser = await User.findByIdAndUpdate(
      senderID,
      { $pull: { friend_requests_sent: { receiverId: receiverID } },
        $push: { friends: receiverID } },
      { new: true }
    );

    console.log("Friend request accepted successfully");
    res.status(200).json({ message: "Friend request accepted", receiverUser: updatedReceiverUser, senderUser: updatedSenderUser });
  } catch (err) {
    console.error("Error in acceptFriendRequest:", err);
    res.status(400).json({ message: "Something went wrong", error: err.message });
  }
}

async function declineFriendRequest(req, res){
  try {
    const receiverID = req.user_id;
    const senderID = req.params.senderId;

    // Remove sender from the receivers friend_requests_received array
    const updatedReceiverUser = await User.findByIdAndUpdate(
      receiverID,
      {
        $pull: {friend_requests_received: {senderId: senderID}}
      },
      {new: true}
    )

    // Remove receiver from the senders friend_requests_sent array
    const updatedSenderUser = await User.findByIdAndUpdate(
      senderID,
      {
        $pull: {friend_requests_sent: {receiverId: receiverID}}
      },
      {new: true}
    )

    res.status(200).json({message: "Friend request declined", receiverUser: updatedReceiverUser, senderUser: updatedSenderUser})
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Something went wrong" });
  }
}

async function cancelFriendRequest(req, res) {
  try{
    const senderId = req.user_id;
    const receiverId = req.params.receiverId;
    const updatedSender = await User.findByIdAndUpdate(
      senderId,
      { $pull: { friend_requests_sent: { receiverId } } },
      { new: true }
    );
    const updatedReceiver = await User.findByIdAndUpdate(
      receiverId,
      { $pull: { friend_requests_received: { senderId } } },
      { new: true }
    );
    res.status(200).json({ message: "Friend request cancelled", updatedSender,updatedReceiver });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Something went wrong" });
  }
}

async function removeFriend(req, res){
  try {
    const userID = req.user_id; // The logged-in user removing the friend
    const friendID = req.params.friendId; // The friend to remove (from URL)

    // Remove friend from the logged-in user's friends array
    const updatedUser = await User.findByIdAndUpdate(
      userID,
      {
        $pull: {friends: friendID}
      },
      {new: true}
    )

    // Remove the logged-in user from the friend's friends array
    const updatedFriend = await User.findByIdAndUpdate(
      friendID,
      {
        $pull: {friends: userID}
      },
      {new: true}
    )

    res.status(200).json({message: "Friend removed", user: updatedUser, friend: updatedFriend})
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Something went wrong" });
  }
}

async function getFriends(req, res){
  try {
    const userID = req.params.id;
    const user = await User.findById(userID).populate("friends");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({message: "Retrieved friends", friends: user.friends });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Something went wrong" });
  }
}

async function getFriendRequestsReceived(req, res){
  try {
    const authenticatedUserID = req.user_id;
    const requestedUserID = req.params.id;

    // Ensure user can only access their own friend requests
    if (authenticatedUserID !== requestedUserID) {
      return res.status(403).json({ message: "You can only view your own friend requests" });
    }

    const user = await User.findById(requestedUserID).populate("friend_requests_received.senderId");
    res.status(200).json({message: "Retrieved friend requests received", friendRequests: user.friend_requests_received });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Something went wrong" });
  }
}

async function getFriendRequestsSent(req, res){
  try {
    const authenticatedUserID = req.user_id;
    const requestedUserID = req.params.id;

    // Ensure user can only access their own friend requests
    if (authenticatedUserID !== requestedUserID) {
      return res.status(403).json({ message: "You can only view your own friend requests" });
    }

    const user = await User.findById(requestedUserID).populate("friend_requests_sent.receiverId");
    res.status(200).json({message: "Retrieved friend requests sent", friendRequests: user.friend_requests_sent });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Something went wrong" });
  }
}

const UsersController = {
  create: create,
  deleteAccount: deleteAccount,
  index: index,
  getUserById: getUserById,
  getUserByUsername: getUserByUsername,
  update: update,
  verifyPassword: verifyPassword,
  sendFriendRequest: sendFriendRequest,
  acceptFriendRequest: acceptFriendRequest,
  declineFriendRequest: declineFriendRequest,
  cancelFriendRequest: cancelFriendRequest,
  removeFriend: removeFriend,
  getFriends: getFriends,
  getFriendRequestsReceived: getFriendRequestsReceived,
  getFriendRequestsSent: getFriendRequestsSent
};
module.exports = UsersController;
