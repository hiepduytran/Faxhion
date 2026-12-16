const rateLimit = require("express-rate-limit");

const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    error: "Too Many Requests",
    message: "Too many requests, please try again later.",
  },
});

const authRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    error: "Too Many Requests",
    message: "Too many authentication attempts, please try again later.",
  },
});

module.exports = { apiRateLimiter, authRateLimiter };
