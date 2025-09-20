require("dotenv").config();
const mongoose = require("mongoose");
const { Schema, Types } = mongoose;
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const userSchema = new Schema({
  name: {
    type: String,
    trim: true,
  },
  email: {
    type: String,
    trim: true,
    unique: [true, "Email must be unique"],
  },
  phone: {
    type: Number,
    trim: true,
    unique: [true, "Email must be unique"],
  },
  password: {
    type: String,
    trim: true,
    require: true,
  },
  image: {
    type: String,
    trim: true,
  },
  isEmailVerified: Boolean,
  isPhoneVerified: Boolean,
  address: {
    type: String,
    trim: true,
  },
  city: {
    type: String,
    trim: true,
  },
  state: {
    type: String,
    trim: true,
  },
  country: {
    type: String,
    trim: true,
    default: "Bangladesh",
  },
  zipCode: {
    type: Number,
  },
  dateOfBirth: Date,
  gender: {
    type: String,
    trim: true,
    enum: ["male", "female", "other"],
  },
  lastLogin: Date,
  lastLogout: Date,
  cart: [
    {
      type: Types.ObjectId,
      ref: "Product",
    },
  ],
  wishList: [
    {
      type: Types.ObjectId,
      ref: "Product",
    },
  ],
  newsLetterSubscribe: Boolean,
  role: [
    {
      type: Types.ObjectId,
      ref: "Role",
    },
  ],
  permission: [
    {
      type: Types.ObjectId,
      ref: "Permission",
    },
  ],
  resetPasswordOtp: Number,
  resetPasswordExpires: Date,
  twoFactorEnabled: Boolean,
  isBlocked: Boolean,
  isActive: Boolean,
  refreshToken: {
    type: String,
    trim: true,
  },
});
// make a hash password with mongoose middleware
userSchema.pre("save", async function (next) {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});
// check user email and phone already exist or not
userSchema.pre("save", async function (next) {
  const isExist = await this.constructor.findOne({
    email: this.email,
  });
  if (isExist && !isExist._id.equals(this._id)) {
    throw new Error("email or phone already exist");
  }
  next();
});
// compare password method
userSchema.methods.comparePassword = async function (humanPass) {
  return await bcrypt.compare(humanPass, this.password);
};
// generate access token method
userSchema.methods.generateAccessToken = async function () {
  return await jwt.sign(
    {
      id: this._id,
      email: this.email,
      role: this.role,
      phone: this.phone,
    },
    process.env.ACCESSTOKEN_SECRET,
    { expiresIn: process.env.ACCESSTOKEN_EXPIRE }
  );
};
// generate refresh token method
userSchema.methods.generateRefreshToken = async function () {
  return await jwt.sign(
    {
      id: this._id,
    },
    process.env.REFRESHTOKEN_SECRET,
    { expiresIn: process.env.REFRESHTOKEN_EXPIRE }
  );
};

// verify access token method
userSchema.methods.verifyAccessToken = async function (token) {
  return await jwt.verify(token, process.env.ACCESSTOKEN_SECRET);
};
// verify refresh token method
userSchema.methods.verifyRefreshToken = async function (token) {
  return await jwt.verify(token, process.env.REFRESHTOKEN_SECRET);
};

module.exports = mongoose.model("User", userSchema);
