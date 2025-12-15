const express = require("express");
const router = express.Router();

const PasswordResetController = require("../controllers/passwordReset.js");

router.post("/forgot", PasswordResetController.requestReset);
router.post("/reset", PasswordResetController.passwordReset);

module.exports = router;