const {
  uploadCloudinaryFile,
  deleteCloudinaryFile,
} = require("../helpers/cloudinary");
const { customError } = require("../helpers/customError");
const { apiResponse } = require("../utils/apiResponse");
const { asyncHandaler } = require("../utils/asyncHandaler");
const { validateProduct } = require("../validation/product.validation");
const productModel = require("../models/product.model");
const { generateQrCode, generateBarCode } = require("../helpers/QrCode");

// create a new product
exports.createProduct = asyncHandaler(async (req, res) => {
  // validate product information
  const data = await validateProduct(req);
  // upload imagres to cloudinary
  const allImageInfo = [];
  for (const image of data.image) {
    const imageInfo = await uploadCloudinaryFile(image.path);
    allImageInfo.push(imageInfo);
  }
  // now save the product to database
  const product = await productModel.create({ ...data, image: allImageInfo });
  if (!product)
    throw new customError(400, "Product creation failed. Please try again.");
  // create a qr code for the product
  const link = `${process.env.FRONTEND_URL}/product/${product.slug}`;
  const barCodeText = data.qrCode
    ? data.qrCode
    : `${product.slug}-${product.name.slice(0, 3)}-${new Date().getFullYear()}`;
  const qrCode = await generateQrCode(link);
  // create a bar code

  const barCode = await generateBarCode(barCodeText);
  // now update the product with qr code and bar code
  product.qrCode = qrCode;
  product.barCode = barCode;
  // product variant
  if (!data.retailPrice && !data.wholeSalePrice && !data.color) {
    product.variantType = "multiple";
  } else {
    product.variantType = "single";
  }
  await product.save();
  // send response
  return apiResponse(res, 201, "Product created successfully", {
    product,
  });
});

// get all products
exports.getAllProducts = asyncHandaler(async (req, res) => {
  const { sort_by } = req.query;
  let sortQuery = {};
  if (sort_by === "created-desending") {
    sortQuery = { createdAt: -1 };
  } else if (sort_by === "created-ascending") {
    sortQuery = { createdAt: 1 };
  } else if (sort_by === "price-desending") {
    sortQuery = { retailPrice: -1 };
  } else if (sort_by === "price-ascending") {
    sortQuery = { retailPrice: 1 };
  } else if (sort_by === "title-desending") {
    sortQuery = { name: -1 };
  } else if (sort_by === "title-ascending") {
    sortQuery = { name: 1 };
  } else {
    sortQuery = { createdAt: -1 };
  }

  const products = await productModel
    .find()
    .sort(sortQuery)
    .populate({
      path: "category",
      select: "-subCategory -createdAt -updatedAt -__v",
    })
    .populate({
      path: "subCategory",
    })
    .populate({
      path: "brand",
    });
  if (!products) throw new customError(404, "No products found");
  apiResponse.sendSuccess(res, 200, "Products retrieved successfully", {
    products,
  });
});

// get a single product by slug
exports.getSingleProduct = asyncHandaler(async (req, res) => {
  const { slug } = req.params;
  const product = await productModel
    .findOne({ slug })
    .populate({
      path: "category",
      select: "-subCategory -createdAt -updatedAt -__v",
    })
    .populate({
      path: "subCategory",
    })
    .populate({
      path: "brand",
    });
  if (!product) throw new customError(404, "Product not found");
  apiResponse.sendSuccess(res, 200, "Product retrieved successfully", {
    product,
  });
});

// update a product information
exports.updateProduct = asyncHandaler(async (req, res) => {
  const { slug } = req.params;
  const product = await productModel.findOneAndUpdate({ slug }, req.body, {
    new: true,
  });

  if (!product) throw new customError(404, "Product not found");

  apiResponse.sendSuccess(res, 200, "Product info updated successfully", {
    product,
  });
});

//update product images
exports.updateProductImage = asyncHandaler(async (req, res) => {
  const { slug } = req.params;
  const product = await productModel.findOne({ slug });
  if (!product) throw new customError(404, "Product not found");
  // delete image from cloudinary
  for (const imageid of req.body.imageid) {
    await deleteCloudinaryFile(imageid);
    product.image = product.image.filter((img) => img.publicId !== imageid);
  }
  // upload new images to cloudinary
  for (const image of req.files.image) {
    const imageInfo = await uploadCloudinaryFile(image.path);
    product.image.push(imageInfo);
  }
  await product.save();

  apiResponse.sendSuccess(res, 200, "Product images updated successfully", {
    product,
  });
});

// get product by category id subCategoryid and brand id
exports.getProducts = asyncHandaler(async (req, res) => {
  const { category, subCategory, brand, tag } = req.query;
  let query;
  if (category) {
    query = { ...query, category: category };
  }
  if (brand) {
    if (Array.isArray(brand)) {
      query = { ...query, brand: { $in: brand } };
    } else {
      query = { ...query, brand: brand };
    }
  }
  if (subCategory) {
    query = { ...query, subCategory: subCategory };
  }
  if (tag) {
    if (Array.isArray(tag)) {
      query = { ...query, tag: { $in: tag } };
    } else {
      query = { ...query, tag: tag };
    }
  }

  const products = await productModel.find(query);
  if (!products) throw new customError(404, "No products found");
  apiResponse.sendSuccess(res, 200, "Products fetched successfully", products);
});

//get product by price filter
exports.priceFilterProducts = asyncHandaler(async (req, res) => {
  const { minPrice, maxPrice } = req.query;
  if (!minPrice || !maxPrice)
    throw new customError(400, "Min and max price are required");
  const products = await productModel.find({
    $and: [{ retailPrice: { $gte: minPrice, $lte: maxPrice } }],
  });

  if (!products) throw new customError(404, "No products found");
  apiResponse.sendSuccess(res, 200, "Products fetched successfully", products);
});
// product pagination
exports.productspagination = asyncHandaler(async (req, res) => {
  const { page, item } = req.query;
  let skipamount = (page - 1) * item;
  const totalitems = await productModel.countDocuments();
  const tatalPage = Math.ceil(totalitems / item);
  const products = await productModel
    .find()
    .skip(skipamount)
    .limit(item)
    .populate({
      path: "category",
      select: "-subCategory -createdAt -updatedAt -__v",
    })
    .populate({ path: "subCategory" })
    .populate({ path: "brand" });
  if (!products) throw new customError(404, "No products found");
  apiResponse.sendSuccess(res, 200, "Products fetched successfully", {
    products,
    totalitems,
    tatalPage,
  });
});
