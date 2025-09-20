const { customError } = require("../helpers/customError");
const { apiResponse } = require("../utils/apiResponse");
const { asyncHandaler } = require("../utils/asyncHandaler");
const discountModel = require("../models/discount.model");
const { validateDiscount } = require("../validation/discount.validation");
const categoryModel = require("../models/category.model");
const subCategoryModel = require("../models/subCategory.model");

// Create Discount
exports.createDiscount = asyncHandaler(async (req, res) => {
  const validatedData = await validateDiscount(req);
  const discount = await discountModel.create(validatedData);

  if (!discount) throw new customError(400, "Failed to create discount");

  // if discount plan is category
  if (discount.discountPlan === "category" && validatedData.category) {
    await categoryModel.findByIdAndUpdate(validatedData.category, {
      discount: discount._id,
    });
  }

  // if discount plan is subCategory, update subCategory discount field
  if (discount.discountPlan === "subCategory" && validatedData.subCategory) {
    await subCategoryModel.findByIdAndUpdate(validatedData.subCategory, {
      discount: discount._id,
    });
  }

  apiResponse.sendSuccess(
    res,
    201,
    { discount },
    "Discount created successfully"
  );
});

// get all discount
exports.getAllDiscounts = asyncHandaler(async (req, res) => {
  const discounts = await discountModel.find().sort({ createdAt: -1 });
  if (!discounts) throw new customError(404, "No discounts found");
  apiResponse.sendSuccess(res, 200, "Discount retrieved", { discount });
});

// get single discount by slug
exports.getSingleDiscount = asyncHandaler(async (req, res) => {
  const { slug } = req.params;
  const discount = await discountModel
    .findOne({ slug })
    .populate(["category", "subCategory"]);
  if (!discount) throw new customError(404, "Discount not found");
  apiResponse.sendSuccess(res, 200, "Discount retrieved", { discount });
});

// update discount by slug
exports.updateDiscount = asyncHandaler(async (req, res) => {
  const { slug } = req.params;
  const validatedData = await validateDiscount(req);
  const discount = await discountModel.findOne({ slug });
  if (!discount) throw new customError(404, "Discount not found");
  //   if discount plan is category, remove discount from previous category
  if (discount.discountPlan === "category" && discount.category) {
    await categoryModel.findByIdAndUpdate(discount.category, {
      discount: null,
    });
  }
  //   if discount plan is subCategory, remove discount from previous subCategory
  if (discount.discountPlan === "subCategory" && discount.subCategory) {
    await subCategoryModel.findByIdAndUpdate(discount.subCategory, {
      discount: null,
    });
  }
  //   now update new discount category
  if (validatedData.discountPlan === "category" && validatedData.category) {
    await categoryModel.findByIdAndUpdate(validatedData.category, {
      discount: discount._id,
    });
  }
  //   now update new discount subCategory
  if (
    validatedData.discountPlan === "subCategory" &&
    validatedData.subCategory
  ) {
    await subCategoryModel.findByIdAndUpdate(validatedData.subCategory, {
      discount: discount._id,
    });
  }
  //   update discount
  const updatedDiscount = await discountModel.findOneAndUpdate(
    { slug },
    validatedData,
    { new: true }
  );
  if (!updatedDiscount) throw new customError(400, "Failed to update discount");
  apiResponse.sendSuccess(res, 200, "Discount updated successfully", {
    updatedDiscount,
  });
});

// delete discount by slug
