const Joi = require("joi");
const { customError } = require("../helpers/customError");

// Category validation schema
const categoryValidationSchema = Joi.object({
  name: Joi.string().trim().min(1).max(50).required().messages({
    "string.base": "Category name must be a string",
    "string.empty": "Category name is required",
    "string.min": "Category name must be at least 2 characters long",
    "string.max": "Category name must be at most 50 characters long",
    "any.required": "Category name is required",
  }),
  image: Joi.any().optional(),
  subcategory: Joi.array().items(Joi.string()).optional(),
  isActive: Joi.boolean().optional(),
}).unknown(true);

// Validate category
exports.validateCategory = async (req) => {
  try {
    const value = await categoryValidationSchema.validateAsync(req.body, {
      abortEarly: true, // stop at first error
    });
    //    sanitize image
    const image = req?.files?.image[0];
    const allowFormat = ["image/jpg", "image/png", "image/jpeg"];
    if (image?.length > 1) {
      throw new customError(400, "only one image is allowed");
    }
    if (image?.size > 5 * 1024 * 1024) {
      throw new customError(400, "image size must be less than 30kb");
    }
    if (!allowFormat.includes(image?.mimetype)) {
      throw new customError(400, "only jpg, png and jpeg format is allowed");
    }
    return { name: value.name, image: req?.files?.image[0] };
  } catch (error) {
    if (error.data == null) {
      throw new customError(400, error);
    } else {
      console.log(error?.details?.map((item) => item.message));
      throw new customError(
        400,
        `${error?.details?.map((item) => item.message)}`
      );
    }
  }
};
