const { StatusCodes } = require("http-status-codes");
const ApiError = require("../utils/ApiError");

const formatZodIssues = (issues) =>
  issues.map((issue) => ({
    field: issue.path.join(".") || "request",
    message: issue.message,
  }));

const setRequestQuery = (req, sanitizedQuery) => {
  Object.defineProperty(req, "query", {
    value: sanitizedQuery,
    writable: true,
    enumerable: true,
    configurable: true,
  });
};

/**
 * Validates incoming request data against Zod schemas.
 * Accepts either a Zod schema (validates req.body) or an object
 * containing optional { body, params, query } Zod schemas.
 *
 * @param {Object} schema - Zod schema or { body, params, query } schema map
 * @returns {Function} Express middleware
 */
const validateRequest = (schema) => (req, res, next) => {
  if (!schema) {
    return next();
  }

  // Shorthand: a single Zod schema validates req.body directly.
  if (typeof schema.safeParse === "function") {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(
        new ApiError(
          StatusCodes.BAD_REQUEST,
          "Validation failed",
          formatZodIssues(result.error.issues)
        )
      );
    }
    req.body = result.data;
    return next();
  }

  const parts = ["body", "params", "query"];
  const collectedErrors = [];

  for (const part of parts) {
    const partSchema = schema[part];
    if (!partSchema || typeof partSchema.safeParse !== "function") {
      continue;
    }

    const result = partSchema.safeParse(req[part]);
    if (!result.success) {
      collectedErrors.push(...formatZodIssues(result.error.issues));
    } else if (part === "query") {
      setRequestQuery(req, result.data);
    } else {
      req[part] = result.data;
    }
  }

  if (collectedErrors.length > 0) {
    return next(
      new ApiError(
        StatusCodes.BAD_REQUEST,
        "Validation failed",
        collectedErrors
      )
    );
  }

  return next();
};

module.exports = validateRequest;
