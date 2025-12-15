const { get } = require("mongoose");
const User = require("../models/user");
const crypto = require("crypto"); //builtin module reqd for token gen
const nodemailer = require("nodemailer"); //module reqd to send email 
const bcrypt = require("bcrypt");

async function requestReset(req, res) {
  try {
    console.log("Raw Request Body:", req.body);
    //find the email
    const user = await User.findOne({email : req.body.email});
    if (!user){
      return res.status(404).json({ message: "Email not found."})
    }
    
    //generate reset token
    const token = crypto.randomBytes(32).toString("hex");

    //set token + expiry on the user
    user.resetToken = token;
    user.resetTokenExpire = Date.now() + 10 * 60 * 1000 //10 minutes
    await user.save();

    //send email using sendEmail helper function
    await sendEmail(user.email, token)

    //response to frontend
    res.status(200).json({
      message: "Reset email sent. Please check your inbox."
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({message: "Email not found"})
  }
}

async function passwordReset(req, res) {
  //verify token
  try {
    const user = await User.findOne({
      resetToken: req.body.resetToken,
      resetTokenExpire: {$gt: Date.now()} //get resetTokenExpire greater than Date.now(), $ - query operator, gt greater than
    });
    
    if (!user){
      return res.status(404).json({message: "Invalid or expired token"});
    }

    //update user password in DB
    user.password = await bcrypt.hash(req.body.password, 10) //pass in new password and hash it
    user.resetToken = undefined;    //clear token
    user.resetTokenExpire = undefined;
    await user.save();

    //response to frontend
    res.status(200).json({
      message: "Password updated successfully."
    });
    
  } catch (err){
    console.log(err);
    return res.status(500).json({message: "unable to reset password"});
  }
}

async function sendEmail(customerEmail, token){
  try {
    //SMTP Transport
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST, //e.g. "smtp.gmail.com" or "smtp.sendgrid.net"
      port: 587,        //recommended default for email client
      secure: false,    //TLS starts automatically on port 587
      auth: {
        user: process.env.SMTP_USER,  //Gmail: your email, SendGrid: "apikey"
        pass: process.env.SMTP_PASS   //Gmail: app password, SendGrid: API key
      }
    });

    //Email content
    await transporter.sendMail({
      from: process.env.FROM_EMAIL,   //senders email
      to: customerEmail,
      subject: "Reset your password",
      text: `Password reset link: http://localhost:5173/reset/${token}`
    })
  } catch (err) {
    console.error("Error sending email !", err)
  }
}

const PasswordResetController = {
  requestReset: requestReset,
  passwordReset: passwordReset,
};

module.exports = PasswordResetController;