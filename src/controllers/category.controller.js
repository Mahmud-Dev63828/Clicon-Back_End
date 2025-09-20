const { customError } = require("../helpers/customError");
const { apiResponse } = require("../utils/apiResponse");
const { asyncHandaler } = require("../utils/asyncHandaler");
const categoryModel = require("../models/category.model");
const { validateCategory } = require("../validation/category.validation");
const {
  uploadCloudinaryFile,
  deleteCloudinaryFile,
} = require("../helpers/cloudinary");

// create category
exports.createCategory = asyncHandaler(async (req, res) => {
  const value = await validateCategory(req);
  //   upload image to cloudinary
  const imageAsset = await uploadCloudinaryFile(value.image.path);
  //   save to database
  const category = await categoryModel.create({
    name: value.name,
    image: imageAsset,
  });
  if (!category) {
    throw new customError(400, "Category create failed");
  }
  apiResponse.sendSuccess(res, 201, category, "Category created successfully");
});

// get all category
exports.getAllCategory = asyncHandaler(async (req, res) => {
  const allCategory = await categoryModel.aggregate([
    {
      $lookup: {
        from: "subcategories", // collection to join
        localField: "subCategory", // field in categories
        foreignField: "_id", // field in subcategories
        as: "subCategory", // output array field
      },
    },
    {
      $project: {
        name: 1,
        image: 1,
        isActive: 1,
        createdAt: 1,
        slug: 1,
        subCategory: 1,
      },
    },
  ]);

  if (!allCategory) throw new customError(401, "category not Found!!");
  apiResponse.sendSuccess(res, 200, "get all category sucessfull", allCategory);
});

// get single category
exports.singleCategory = asyncHandaler(async (req, res) => {
  const { slug } = req.params;
  if (!slug) throw new customError(400, "Category slug not found");
  const category = await categoryModel
    .findOne({ slug })
    .seleect("-createdAt -updatedAt -__v");
  if (!category) throw new customError(404, "Category not found");
  apiResponse.sendSuccess(
    res,
    200,
    category,
    " single Category get successfully"
  );
});

// update category
exports.updateCategory = asyncHandaler(async (req, res) => {
  const { slug } = req.params;
  if (!slug) throw new customError(400, "Category slug not found");
  const category = await categoryModel.findOne({ slug });
  if (!category) throw new customError(404, "Category not found");
  if (req?.body?.name) {
    category.name = req?.body?.name;
  }
  if (req?.files?.image.length) {
    // delete old image from cloudinary
    const response = await deleteCloudinaryFile(category.image.publicId);
    console.log(response);
    // upload new image to cloudinary
    const uploadAsset = await uploadCloudinaryFile(req?.files?.image[0].path);
    category.image = uploadAsset;
  }
  await category.save();
  apiResponse.sendSuccess(res, 200, category, "Category updated successfully");
});

// delete category
exports.deleteCategory = asyncHandaler(async (req, res) => {
  const { slug } = req.params;
  if (!slug) throw new customError(400, "Category slug not found");
  const category = await categoryModel.findOneAndDelete({ slug });

  if (!category) throw new customError(404, "Category not found");
  // delete old image from cloudinary
  await deleteCloudinaryFile(category.image.publicId);
  apiResponse.sendSuccess(res, 200, {}, "Category deleted successfully");
});

// active category
exports.activeCategory = asyncHandaler(async (req, res) => {
  const { active } = req.query;

  if (!active) throw new customError(400, "Category active not found");
  const category = await categoryModel.find({ isActive: active });

  if (!category) throw new customError(404, "Category not found");
  apiResponse.sendSuccess(
    res,
    200,
    category,
    "active Category get successfully"
  );
});
