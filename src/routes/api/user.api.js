const express = require("express");
const _ = express.Router();
const userController = require("../../controllers/user.controller");
_.route("/registation").post(userController.regisrtation);
_.route("/verify-email").post(userController.verifyEmail);
_.route("/resend-otp").post(userController.resendOtp);
_.route("/forgot-password").post(userController.forgotPassword);
_.route("/reset-password").post(userController.resetPassword);
_.route("/login").post(userController.login);
_.route("/logout").post(userController.logout);

module.exports = _;
