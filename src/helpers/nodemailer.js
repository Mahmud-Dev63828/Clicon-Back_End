const nodemailer = require("nodemailer");
const { customError } = require("./customError");

// Create a test account or replace with real credentials.
const transporter = nodemailer.createTransport({
  service: "gmail",
  secure: process.env.NODE_ENV == "development" ? false : true,
  auth: {
    user: "mahmudul.hasan63828@gmail.com",
    pass: "cfnp npjb wfao ojik",
  },
});

exports.mailer = async (subject = "confirm registration", template, email) => {
  try {
    const info = await transporter.sendMail({
      from: "mahmudul.hasan63828@gmail.com",
      to: email,
      subject: subject,
      text: "Hello world?", // plain‑text body
      html: template, // HTML body
    });
  } catch (error) {
    console.log("error from nodemailer", error);

    throw new customError(501, "mail not send" + error);
  }
};
