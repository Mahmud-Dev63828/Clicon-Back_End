const axios = require("axios");
const { customError } = require("../helpers/customError");
require("dotenv").config();
exports.sendSms = async (number, message) => {
  try {
    const response = await axios.post(process.env.BULKSMSAPI, {
      api_key: process.env.API_KEY,
      type: "text",
      senderid: process.env.SENDER_ID,
      number: Array.isArray(number) ? number.join(",") : number,
      message: message,
    });
    return response.data;
  } catch (error) {
    console.error("SMS Error:", error.response?.data || error.message);
    throw new customError(500, "error in sending sms");
  }
};
