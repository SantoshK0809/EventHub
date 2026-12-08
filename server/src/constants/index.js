const ENVIRONMENTS = Object.freeze({
  DEVELOPMENT: "development",
  PRODUCTION: "production",
  TEST: "test",
});

const API_PREFIX = "/api/v1";

const REQUEST_LIMITS = Object.freeze({
  JSON_BODY: "100kb",
  URLENCODED_BODY: "100kb",
});

const RATE_LIMIT = Object.freeze({
  WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  MAX_REQUESTS: 100,
});

module.exports = {
  ENVIRONMENTS,
  API_PREFIX,
  REQUEST_LIMITS,
  RATE_LIMIT,
};
