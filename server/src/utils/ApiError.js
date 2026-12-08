const { StatusCodes } = require("http-status-codes");

class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code for the error response
   * @param {string} message - Human-readable error message
   * @param {Array} [errors=[]] - Optional structured error details (e.g., field validation errors)
   * @param {string} [stack=""] - Optional stack trace override
   */
  constructor(
    statusCode = StatusCodes.INTERNAL_SERVER_ERROR,
    message = "Internal server error",
    errors = [],
    stack = ""
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.success = false;
    this.errors = Array.isArray(errors) ? errors : [errors];
    this.isOperational = true;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

module.exports = ApiError;
