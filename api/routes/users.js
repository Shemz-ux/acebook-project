const express = require("express");
const UsersController = require("../controllers/users");
const router = express.Router();
const tokenChecker = require('../middleware/tokenChecker')


router.post("/", UsersController.create);

router.get("/", tokenChecker, UsersController.index);

router.get("/username/:username", tokenChecker, UsersController.getUserByUsername);

router.get("/:id", tokenChecker, UsersController.getUserById);

router.delete("/:id", tokenChecker, UsersController.deleteAccount);

router.get("/:id/friends", tokenChecker, UsersController.getFriends);

router.get("/:id/friend-requests/received", tokenChecker, UsersController.getFriendRequestsReceived);

router.get("/:id/friend-requests/sent", tokenChecker, UsersController.getFriendRequestsSent);

router.patch("/:id", tokenChecker, UsersController.update);

router.post("/verify-password", tokenChecker, UsersController.verifyPassword);

router.post("/:id/friend-requests", tokenChecker, UsersController.sendFriendRequest);

router.delete("/:id/friends/remove/:friendId", tokenChecker, UsersController.removeFriend);

router.patch("/:id/friend-requests/:senderId/accept", tokenChecker, UsersController.acceptFriendRequest);

router.patch("/:id/friend-requests/:senderId/decline", tokenChecker, UsersController.declineFriendRequest);

router.patch("/:id/friend-requests/:receiverId/cancel", tokenChecker, UsersController.cancelFriendRequest);


module.exports = router;
