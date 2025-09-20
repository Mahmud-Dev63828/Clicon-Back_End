const { customError } = require("./customError");
const fs = require("fs");

require("dotenv").config();
const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET,
});

exports.uploadCloudinaryFile = async (filePath) => {
  try {
    if (!filePath || !fs.existsSync(filePath)) {
      throw new customError(400, "File path is required");
    }
    // Upload file to cloudinary
    const response = await cloudinary.uploader.upload(filePath, {
      resource_type: "image",
      quality: "auto",
    });
    if (response) {
      // remove file from local storage
      fs.unlinkSync(filePath);
    }
    return { publicId: response.public_id, url: response.secure_url };
  } catch (error) {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    throw new customError(500, "Cloudinary upload failed");
  }
};

// delete file from cloudinary
exports.deleteCloudinaryFile = async (publicId) => {
  try {
    const response = await cloudinary.uploader.destroy(publicId);
    return response;
  } catch (error) {
    throw new customError(500, "Cloudinary delete failed");
  }
};
