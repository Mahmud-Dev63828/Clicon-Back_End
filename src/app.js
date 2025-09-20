require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { globalErrorHandler } = require("./helpers/globalErrorHandler");
const morgan = require("morgan");
const app = express();
//  all global middleware
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("short"));
}
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors());

// routes
app.use("/api/v1", require("./routes/index.api"));

//  global error handaling middleware (eta sobar last e hobe)
app.use(globalErrorHandler);

module.exports = { app };
