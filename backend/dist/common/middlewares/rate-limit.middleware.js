"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const rateLimit = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");
const { getRedisClient } = require("../redis/redis.service");
const { env } = require("../../config/env");
function buildStore(prefix) {
    if (env.nodeEnv === "test" || !env.redisUrl)
        return undefined;
    try {
        const client = getRedisClient();
        if (!client)
            return undefined;
        let connecting = null;
        return new RedisStore({
            prefix: `faxhion:rl:${prefix}:`,
            sendCommand: async (...args) => {
                if (client.status === "wait") {
                    if (!connecting) {
                        connecting = client.connect().finally(() => {
                            connecting = null;
                        });
                    }
                    await connecting;
                }
                return client.call(...args);
            },
        });
    }
    catch {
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
//# sourceMappingURL=rate-limit.middleware.js.map