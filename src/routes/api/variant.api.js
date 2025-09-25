const express = require("express");
const _ = express.Router();
const variantController = require("../../controllers/variant.controller");
const { upload } = require("../../middleware/multer.middleware");
_.route("/create-variant").post(
  upload.fields([{ name: "image", maxCount: 10 }]),
  variantController.createVariant
);
_.route("/all-variants").get(variantController.getAllVariants);
_.route("/single-variant/:slug").get(variantController.getSingleVariant);
_.route("/upload-variantimage/:slug").post(
  upload.fields([{ name: "image", maxCount: 10 }]),
  variantController.uploadVariantImage
);

module.exports = _;
