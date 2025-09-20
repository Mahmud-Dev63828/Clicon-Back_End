const { customError } = require("../helpers/customError");
const { apiResponse } = require("../utils/apiResponse");
const { asyncHandaler } = require("../utils/asyncHandaler");
const brandModel = require("../models/brand.model");
const { validateBrand } = require("../validation/brand.validation");
const {
  uploadCloudinaryFile,
  deleteCloudinaryFile,
} = require("../helpers/cloudinary");
const NodeCache = require("node-cache");
const myCache = new NodeCache();

// create brand
exports.createBrand = asyncHandaler(async (req, res) => {
  const value = await validateBrand(req);
  //    upload image to cloudinary
  const imageAsset = await uploadCloudinaryFile(value.image.path);
  //   save brand to database
  const brand = new brandModel({
    name: value.name,
    image: imageAsset,
  });
  await brand.save();
  if (!brand) throw new customError(500, "Unable to create brand");
  apiResponse.sendSuccess(res, 201, "Brand created successfully", brand);
});

// get all brands
exports.getAllBrands = asyncHandaler(async (req, res) => {
  const value = myCache.get("brands");
  if (value === undefined) {
    const brands = await brandModel.find().sort({ createdAt: -1 });
    const brandCached = myCache.set("brands", JSON.stringify(brands), 1000);
    if (!brands || brands.length === 0)
      throw new customError(404, "No brand found");
    apiResponse.sendSuccess(res, 200, "Brands retrieved successfully", brands);
  }
  apiResponse.sendSuccess(
    res,
    200,
    "Brands retrieved successfully",
    JSON.parse(value)
  );
});

// get single one
exports.getSingleBrand = asyncHandaler(async (req, res) => {
  const { slug } = req.params;
  if (!slug) throw new customError(401, "Invalid brand slug");
  const brand = await brandModel.findOne({ slug });
  if (!brand) throw new customError(404, "No brand found");
  apiResponse.sendSuccess(res, 200, "Brand retrieved successfully", brand);
});

// update brand
exports.updateBrand = asyncHandaler(async (req, res) => {
  const { slug } = req.params;
  if (!slug) throw new customError(401, "Invalid brand slug");
  const brand = await brandModel.findOne({ slug });
  if (!brand) throw new customError(404, "No brand found");
  //   update brand information
  if (req?.files?.image) {
    // delete old image from cloudinary
    const response = await deleteCloudinaryFile(brand.image.publicId);
    // upload new image to cloudinary
    const uploadAsset = await uploadCloudinaryFile(req?.files?.image[0].path);
    brand.image = uploadAsset;
  }
  brand.name = req?.body?.name || brand.name;
  await brand.save();
  apiResponse.sendSuccess(res, 200, "Brand updated successfully", brand);
});

// delete brand
exports.deletebrand = asyncHandaler(async (req, res) => {
  const { slug } = req.params;
  if (!slug) throw new customError(401, "Slug not Found !");
  const brand = await brandModel.findOne({ slug });
  if (!brand) throw new customError(401, "brand not Found !");
  await deleteCloudinaryFile(brand.image.publicId);
  const brandDeleted = await brandModel.findOneAndDelete({ slug });
  if (!brandDeleted) throw new customError(500, "brand not deleted");
  apiResponse.sendSuccess(res, 200, "brand deleted sucessfully", brand);
});
