const Joi = require("joi");
const { customError } = require("../helpers/customError");

const userValidatiomSchema = Joi.object(
  {
    name: Joi.string().trim().min(5).max(20).messages({
      "string.base": "Name must be a string",
      "string.empty": "Name is required",
      "string.min": "Name must be at least 5 characters long",
      "string.max": "Name must be at most 20 characters long",
      "string.trim": "Spaces at the beginning or end are not allowed",
      "any.required": "Name is required",
    }),

    email: Joi.string()
      .trim()
      .pattern(
        /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/
      )
      .messages({
        "string.base": "Email must be a string",
        "string.empty": "Email is required",
        "string.trim": "Spaces are not allowed",
        "string.pattern.base": "Email format is invalid",
      }),
    phone: Joi.string()
      .trim()
      .empty()
      .pattern(/^(?:\+88|88)?01[3-9]\d{8}$/)
      .messages({
        "string.base": "Phone number must be a number",
        "string.empty": "Phone number is required",
        "string.pattern.base":
          "Invalid Bangladesh phone number format (e.g. 017XXXXXXXX or +88017XXXXXXXX)",
        "any.required": "Phone number is required",
      }),
    password: Joi.string()
      .trim()
      .empty()
      .required()
      .pattern(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
      )
      .messages({
        "string.base": "Password must be a string",
        "string.empty": "Password is required",
        "string.pattern.base":
          "Password must be at least 8 characters long and include at least 1 uppercase letter, 1 lowercase letter, and 1 number",
        "any.required": "Password is required",
      }),
  },
  {
    abortEarly: true,
  }
).unknown(true);

// validate user information
exports.validateUser = async (req) => {
  try {
    const value = await userValidatiomSchema.validateAsync(req.body);
    return value;
  } catch (error) {
    console.log(error.details.map((item) => item.message));
    throw new customError(401, `${error.details.map((item) => item.message)}`);
  }
};
