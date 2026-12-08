const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");
const { StatusCodes } = require("http-status-codes");

const env = require("./config/env");
const { API_PREFIX, RATE_LIMIT, REQUEST_LIMITS } = require("./constants");
const routes = require("./routes");
const ApiError = require("./utils/ApiError");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

// Security headers
app.use(helmet());

// CORS allowlist configured from CLIENT_URL (no wildcard origin with credentials)
const allowedOrigins = env.clientUrl
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(
        new ApiError(StatusCodes.FORBIDDEN, "Origin not allowed by CORS")
      );
    },
    credentials: true,
  })
);

// Request body and cookie parsing with payload size limits
app.use(express.json({ limit: REQUEST_LIMITS.JSON_BODY }));
app.use(
  express.urlencoded({ extended: true, limit: REQUEST_LIMITS.URLENCODED_BODY })
);
app.use(cookieParser(env.cookieSecret));

// Express 5 exposes req.query as a read-only getter, which causes express-mongo-sanitize's
// default middleware to throw when assigning `req.query = ...`. Using `sanitize()` directly
// and redefining `req.query` per request preserves NoSQL injection protection cleanly.
app.use((req, res, next) => {
  if (req.body) {
    mongoSanitize.sanitize(req.body);
  }
  if (req.params) {
    mongoSanitize.sanitize(req.params);
  }
  if (req.query) {
    const sanitizedQuery = mongoSanitize.sanitize({ ...req.query });
    Object.defineProperty(req, "query", {
      value: sanitizedQuery,
      writable: true,
      enumerable: true,
      configurable: true,
    });
  }
  next();
});

// Request logging
if (env.isDevelopment) {
  app.use(morgan("dev"));
} else if (!env.isTest) {
  app.use(morgan("combined"));
}

// Baseline rate limiting for API endpoints
const apiLimiter = rateLimit({
  windowMs: RATE_LIMIT.WINDOW_MS,
  limit: RATE_LIMIT.MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(StatusCodes.TOO_MANY_REQUESTS).json({
      success: false,
      message: "Too many requests, please try again later.",
      errors: [],
    });
  },
});

app.use(API_PREFIX, apiLimiter);

// Versioned API routes
app.use(API_PREFIX, routes);

// 404 handler and centralized error handler (must remain last)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
