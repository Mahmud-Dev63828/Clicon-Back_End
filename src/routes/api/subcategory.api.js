const express = require("express");
const _ = express.Router();
const subCategoryController = require("../../controllers/subCategory.controller");
_.route("/create-subCategory").post(subCategoryController.createSubCategory);
_.route("/all-subCategory").get(subCategoryController.getAllSubCategory);
_.route("/single-subCategory/:slug").get(
  subCategoryController.singleSubCategory
);
_.route("/update-subCategory/:slug").put(
  subCategoryController.updatesubCategory
);

module.exports = _;
