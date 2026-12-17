const rateLimit = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");
const { getRedisClient, isRedisReady } = require("../redis/redis.service");
const { env } = require("../../config/env");

function buildStore(prefix) {
  if (env.nodeEnv === "test") return undefined;
  try {
    const client = getRedisClient();
    if (!client) return undefined;
    return new RedisStore({
      prefix: `faxhion:rl:${prefix}:`,
      sendCommand: (...args) => {
        if (!isRedisReady()) {
          return Promise.reject(new Error("Redis not ready"));
        }
        return client.call(...args);
      },
    });
  } catch {
    return undefined;
  }
}

const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  passOnStoreError: true,
  store: buildStore("api"),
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
  passOnStoreError: true,
  store: buildStore("auth"),
  message: {
    success: false,
    statusCode: 429,
    error: "Too Many Requests",
    message: "Too many authentication attempts, please try again later.",
  },
});

module.exports = { apiRateLimiter, authRateLimiter };
