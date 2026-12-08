/**
 * Wraps an asynchronous Express route handler and forwards any rejected promise
 * to Express's centralized error-handling middleware via next(err).
 *
 * @param {Function} fn - Async controller/middleware function (req, res, next)
 * @returns {Function} Express middleware function
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
