const { customError } = require("../helpers/customError");
const { apiResponse } = require("../utils/apiResponse");
const { asyncHandaler } = require("../utils/asyncHandaler");
const subCategoryModel = require("../models/subCategory.model.js");
const {
  validateSubCategory,
} = require("../validation/subCattegory.validation");
const categoryModel = require("../models/category.model.js");

// create subcategory
exports.createSubCategory = asyncHandaler(async (req, res) => {
  const value = await validateSubCategory(req);
  // save to db
  const subCategory = await subCategoryModel.create(value);
  if (!subCategory) throw new customError(400, "SubCategory create failed");
  // push the subcategory into category
  const category = await categoryModel.findById(value.category);
  if (!category) throw new customError(401, "Category not Found");
  category.subCategory.push(subCategory._id);
  await category.save();
  apiResponse.sendSuccess(
    res,
    201,
    subCategory,
    "SubCategory create successful"
  );
});

// get all subcategory
exports.getAllSubCategory = asyncHandaler(async (req, res) => {
  const allSubCategory = await subCategoryModel.find();
  if (!allSubCategory) throw new customError(401, "allSubCategory not Found!!");
  apiResponse.sendSuccess(
    res,
    200,
    "get all allSubCategory sucessfull",
    allSubCategory
  );
});

// get single category
exports.singleSubCategory = asyncHandaler(async (req, res) => {
  const { slug } = req.params;
  if (!slug) throw new customError(401, "Slug not Found !");
  const subcategory = await subCategoryModel.findOne({ slug });
  if (!subcategory) throw new customError(401, "subcategory not Found !");
  apiResponse.sendSuccess(
    res,
    200,
    "single subcategory found sucesfully",
    subcategory
  );
});

// update subcategory

exports.updatesubCategory = asyncHandaler(async (req, res) => {
  const { slug } = req.params;
  if (!slug) throw new customError(401, "Slug not Found !");
  const subcategory = await subCategoryModel.findOne({ slug });
  subcategory.name = req.body.name || subcategory.name;
  if (req.body.category) {
    // find the category and remove subcategory from arra

    await categoryModel.findOneAndUpdate(
      {
        _id: subcategory.category,
      },
      {
        $pull: { subCategory: subcategory._id },
      },
      {
        new: true,
      }
    );

    // push the subcategory into new category
    await categoryModel.findOneAndUpdate(
      {
        _id: req.body.category,
      },
      {
        $push: { subCategory: subcategory._id },
      },
      {
        new: true,
      }
    );
    subcategory.category = req.body.category || subcategory.category;
  }

  await subcategory.save();
  apiResponse.sendSuccess(
    res,
    200,
    " subcategory updated sucesfully",
    subcategory
  );
});

// delte

exports.deletesubCategory = asyncHandaler(async (req, res) => {
  const { slug } = req.params;
  if (!slug) throw new customError(401, "Slug not Found !");
  const subcategory = await subCategoryModel.findOne({ slug });
  // find the category and remove subcategory from arra
  await categoryModel.findOneAndUpdate(
    {
      _id: subcategory.category,
    },
    {
      $pull: { subCategory: subcategory._id },
    },
    {
      new: true,
    }
  );
  await subCategoryModel.deleteOne({ _id: subcategory._id });
  apiResponse.sendSuccess(
    res,
    200,
    " subcategory updated sucesfully",
    subcategory
  );
});
