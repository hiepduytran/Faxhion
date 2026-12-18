"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const Redis = require("ioredis");
const { env } = require("../../config/env");
let client = null;
let isReady = false;
function getRedisClient() {
    if (client)
        return client;
    const isTls = env.redisUrl.startsWith("rediss://");
    client = new Redis(env.redisUrl, {
        maxRetriesPerRequest: null,
        enableReadyCheck: true,
        lazyConnect: true,
        tls: isTls ? {} : undefined,
        retryStrategy(times) {
            if (times > 5)
                return null;
            return Math.min(times * 500, 3000);
        },
    });
    client.on("ready", () => {
        isReady = true;
        console.log("[Redis] Connected");
    });
    client.on("error", (err) => {
        isReady = false;
        if (!env.isProduction) {
            console.warn("[Redis] Warning:", err.message);
        }
    });
    client.on("close", () => {
        isReady = false;
    });
    return client;
}
async function connectRedis() {
    try {
        const redis = getRedisClient();
        if (redis.status === "wait") {
            await redis.connect();
        }
    }
    catch (err) {
        console.warn("[Redis] Running in degraded mode (cache disabled):", err.message);
    }
}
async function disconnectRedis() {
    if (client) {
        try {
            await client.quit();
        }
        catch {
            client.disconnect();
        }
        client = null;
        isReady = false;
    }
}
async function getCache(key) {
    if (!isReady || !client)
        return null;
    try {
        const raw = await client.get(key);
        return raw ? JSON.parse(raw) : null;
    }
    catch {
        return null;
    }
}
async function setCache(key, value, ttlSeconds = 60) {
    if (!isReady || !client)
        return;
    try {
        await client.set(key, JSON.stringify(value), "EX", ttlSeconds);
    }
    catch {
        // non-fatal
    }
}
async function delCache(...keys) {
    if (!isReady || !client || keys.length === 0)
        return;
    try {
        await client.del(...keys);
    }
    catch {
        // non-fatal
    }
}
function isRedisReady() {
    return isReady;
}
module.exports = {
    getRedisClient,
    connectRedis,
    disconnectRedis,
    getCache,
    setCache,
    delCache,
    isRedisReady,
};
//# sourceMappingURL=redis.service.js.map