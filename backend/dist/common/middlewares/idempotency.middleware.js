"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { getCache, setCache } = require("../redis/redis.service");
const IDEMPOTENCY_TTL_SECONDS = 24 * 60 * 60; // 24 hours
function idempotency(scope = "orders") {
    return async (req, res, next) => {
        const rawKey = req.header("idempotency-key");
        if (!rawKey)
            return next();
        const userId = req.user?.id || "anon";
        const cacheKey = `faxhion:idemp:${scope}:${userId}:${rawKey.trim()}`;
        const cached = await getCache(cacheKey);
        if (cached) {
            res.setHeader("X-Idempotency-Replayed", "true");
            return res.status(cached.statusCode || 200).json(cached.body);
        }
        const originalJson = res.json.bind(res);
        res.json = (body) => {
            if (res.statusCode >= 200 && res.statusCode < 300) {
                setCache(cacheKey, { statusCode: res.statusCode, body }, IDEMPOTENCY_TTL_SECONDS).catch(() => { });
            }
            return originalJson(body);
        };
        return next();
    };
}
module.exports = { idempotency };
//# sourceMappingURL=idempotency.middleware.js.map