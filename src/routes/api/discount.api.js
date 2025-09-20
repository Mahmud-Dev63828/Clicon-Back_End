const express = require("express");
const _ = express.Router();
const discountController = require("../../controllers/discount.controller");

// Create Discount
_.route("/create-discount").post(discountController.createDiscount);
_.route("/all-discounts").get(discountController.getAllDiscounts);
_.route("/single-discount/:slug").get(discountController.getSingleDiscount);
_.route("/update-discount/:slug").put(discountController.updateDiscount);
module.exports = _;
