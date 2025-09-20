const { customError } = require("../helpers/customError");
const { mailer } = require("../helpers/nodemailer");
const User = require("../models/user.model");
const JWT = require("jsonwebtoken");
const {
  registrationTemplate,
  resentTemplate,
  resetPasswordTemplate,
} = require("../template/registration.template");
const { asyncHandaler } = require("../utils/asyncHandaler");
const { validateUser } = require("../validation/user.validation");
const crypto = require("crypto");
const { apiResponse } = require("../utils/apiResponse");
const path = require("path");
const { sendSms } = require("../helpers/sendSms");

exports.regisrtation = asyncHandaler(async (req, res) => {
  const value = await validateUser(req);
  console.log(value);
  // now save the user data
  const userData = await new User({
    name: value.name,
    email: value.email || null,
    phone: value.phone || null,
    password: value.password,
  }).save();

  const otp = crypto.randomInt(1000, 9999);
  const expireTime = Date.now() + 10 * 60 * 1000;
  if (value.email) {
    const flink = `www.mern2404.com/verify/:${userData.email}`;
    //  verification email
    const template = registrationTemplate(
      userData.name,
      otp,
      expireTime,
      flink
    );
    await mailer(template, userData.email);
    userData.resetPasswordOtp = otp;
    userData.resetPasswordExpires = expireTime;
  }
  if (value.phone) {
    const flink = `www.mern2404.com/verify/:${userData.phone}`;
    const smsBody = `Hello ${userData.name}, Your OTP is ${otp}. It will expire in ${expireTime}. Please verify your account by visiting ${flink}`;
    await sendSms(userData.phone, smsBody);
  }

  await userData.save();
  apiResponse.sendSuccess(res, 201, "user registration successful", userData);
});

// verify email
exports.verifyEmail = asyncHandaler(async (req, res) => {
  const { email, otp, phone } = req.body;
  if (!email || !otp) {
    throw new customError(401, "email or otp missing");
  }
  // find the user using email
  const findUser = await User.findOne({
    $and: [
      { $or: [{ email: email }, { phone: phone }] },
      { resetPasswordOtp: otp },
      { resetPasswordExpires: { $gt: Date.now() } },
    ],
  });
  if (!findUser) {
    throw new customError(401, "user not found !! or time expired");
  }
  findUser.isEmailVerified = true;
  findUser.resetPasswordOtp = null;
  findUser.resetPasswordExpires = null;
  await findUser.save();
  apiResponse.sendSuccess(
    res,
    200,
    "email verification successfulll",
    findUser
  );
});

// resend otp
exports.resendOtp = asyncHandaler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    throw new customError(401, "email missing");
  }
  const userData = await User.findOne({
    email: email,
  });

  if (!userData) {
    throw new customError(401, "user not found");
  }

  const otp = crypto.randomInt(1000, 9999);
  const expireTime = Date.now() + 10 * 60 * 1000;
  const flink = `www.mern2404.com/verify-email/:${userData.email}`;
  //  verification email
  const template = resentTemplate(userData.name, otp, expireTime, flink);
  await mailer(template, userData.email);
  userData.resetPasswordOtp = otp;
  userData.resetPasswordExpires = expireTime;
  await userData.save();
  apiResponse.sendSuccess(
    res,
    200,
    "resent otp sent successfull ! Check Your Mail",
    userData
  );
});

// forgot password
exports.forgotPassword = asyncHandaler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    throw new customError(401, "email missing");
  }
  const userData = await User.findOne({
    email: email,
  });

  if (!userData) {
    throw new customError(401, "user not found");
  }

  const flink = `www.mern2404.com/verify-email/:${userData.email}`;
  //  verification email
  const template = resetPasswordTemplate(userData.name, flink);
  await mailer("Forgot Password", template, userData.email);

  apiResponse.sendSuccess(res, 200, " Check Your Mail", userData);
});

// reset password
exports.resetPassword = asyncHandaler(async (req, res) => {
  const { email, newPassword, confirmPassword } = req.body;
  if (!email || !newPassword || !confirmPassword) {
    throw new customError(
      401,
      "email or newpassword or confirmpassword missing"
    );
  }

  const regex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  regex.test(newPassword);
  if (!regex.test(newPassword)) {
    throw new customError(
      401,
      "Password must be at least 8 characters long and include at least 1 uppercase letter, 1 lowercase letter, and 1 number"
    );
  }
  if (newPassword !== confirmPassword) {
    throw new customError(401, "password not match!");
  }
  const findUser = await User.findOne({ email });
  if (!findUser) {
    throw new customError(401, "user not found!");
  }
  // change user password
  findUser.password = newPassword;
  await findUser.save();
  apiResponse.sendSuccess(res, 201, "password change succesfully", findUser);
});

// login
exports.login = asyncHandaler(async (req, res) => {
  const { email, phone, password } = await validateUser(req);
  const findUser = await User.findOne({ email });
  if (!findUser) {
    throw new customError(401, "user not found");
  }
  const isMatchedPassword = await findUser.comparePassword(password);
  if (!isMatchedPassword) {
    throw new customError(401, "invalid password");
  }
  // generete access token and refresh token
  const accessToken = await findUser.generateAccessToken();
  const refreshToken = await findUser.generateRefreshToken();
  // send refresh token in  cookie
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
    maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days
  });
  // set refresh token in db
  findUser.refreshToken = refreshToken;
  await findUser.save();
  apiResponse.sendSuccess(res, 200, "login successful", {
    name: findUser.name,
    accessToken,
  });
});

// logout
exports.logout = asyncHandaler(async (req, res) => {
  const token = req?.headers?.authorization || req?.body?.accessToken;
  const decode = await JWT.verify(token, process.env.ACCESSTOKEN_SECRET);
  const client = await User.findById(decode.id);
  if (!client) throw new customError(401, "user not found");
  // clear refresh token from db
  client.refreshToken = null;
  await client.save();
  // clear cookie from browser
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "development" ? false : true,
    sameSite: "none",
    path: "/",
  });
  // send sms
  const smsRes = await sendSms(
    "01748213644",
    "You are logged out from your account"
  );
  if (smsRes.response_code !== "202") {
    throw new customError(500, "send sms failed");
  }
  // redirect user to home page or login page
  // return res.status(301).redirect("http://localhost:3000/login");
  //send response
  apiResponse.sendSuccess(res, 200, "logout successful", client);
});
