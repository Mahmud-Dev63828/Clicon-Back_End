class apiResponse {
  constructor(message, statusCode, data) {
    this.message = message;
    this.statusCode = statusCode;
    this.data = data;
    this.status = statusCode >= 200 && statusCode < 300 ? "ok" : "error";
  }
  static sendSuccess(res, statusCode, message, data) {
    return res
      .status(statusCode)
      .json(new apiResponse(message, statusCode, data));
  }
}

module.exports = { apiResponse };
