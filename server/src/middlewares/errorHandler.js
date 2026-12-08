const { StatusCodes } = require("http-status-codes");
const { ZodError } = require("zod");
const ApiError = require("../utils/ApiError");
const env = require("../config/env");

const formatDuplicateKeyError = (err) => {
  const fields = err.keyValue ? Object.keys(err.keyValue) : [];
  const fieldLabel = fields.length > 0 ? fields.join(", ") : "field";

  return {
    statusCode: StatusCodes.CONFLICT,
    message: `Duplicate value for ${fieldLabel}`,
    errors: fields.map((field) => ({
      field,
      message: `${field} already exists`,
    })),
  };
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
  let message = err.message || "Internal server error";
  let errors = Array.isArray(err.errors) ? err.errors : [];

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err instanceof ZodError || err.name === "ZodError") {
    statusCode = StatusCodes.BAD_REQUEST;
    message = "Validation failed";
    errors = (err.issues || []).map((issue) => ({
      field: issue.path.join(".") || "request",
      message: issue.message,
    }));
  } else if (err.name === "ValidationError" && err.errors) {
    statusCode = StatusCodes.BAD_REQUEST;
    message = "Validation failed";
    errors = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (err.name === "CastError") {
    statusCode = StatusCodes.BAD_REQUEST;
    message = `Invalid ${err.path || "identifier"}`;
    errors = [
      {
        field: err.path || "id",
        message: "Malformed identifier format",
      },
    ];
  } else if (err.code === 11000) {
    const duplicate = formatDuplicateKeyError(err);
    statusCode = duplicate.statusCode;
    message = duplicate.message;
    errors = duplicate.errors;
  } else if (err.name === "JsonWebTokenError") {
    statusCode = StatusCodes.UNAUTHORIZED;
    message = "Invalid authentication token";
    errors = [];
  } else if (err.name === "TokenExpiredError") {
    statusCode = StatusCodes.UNAUTHORIZED;
    message = "Authentication token has expired";
    errors = [];
  } else if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    statusCode = StatusCodes.BAD_REQUEST;
    message = "Malformed JSON request body";
    errors = [];
  } else if (err.type === "entity.too.large") {
    statusCode = StatusCodes.REQUEST_TOO_LONG;
    message = "Request payload exceeds allowed size limit";
    errors = [];
  }

  const isUnexpectedServerError = statusCode >= StatusCodes.INTERNAL_SERVER_ERROR;

  if (isUnexpectedServerError) {
    console.error("[Server Error]", err);
    if (env.isProduction) {
      message = "Internal server error";
      errors = [];
    }
  }

  const responsePayload = {
    success: false,
    message,
    errors,
    ...(env.isDevelopment && err.stack ? { stack: err.stack } : {}),
  };

  res.status(statusCode).json(responsePayload);
};

module.exports = errorHandler;
