"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const { prisma } = require("../../config/database");
const { isRedisReady } = require("../../common/redis/redis.service");
const router = express.Router();
router.get("/", async (_req, res) => {
    try {
        await prisma.$runCommandRaw({ ping: 1 });
        res.status(200).json({
            success: true,
            status: "ok",
            database: "connected (prisma + mongodb)",
            redis: isRedisReady() ? "connected" : "degraded",
            timestamp: new Date().toISOString(),
        });
    }
    catch {
        res.status(503).json({
            success: false,
            status: "degraded",
            database: "disconnected",
            redis: isRedisReady() ? "connected" : "degraded",
            timestamp: new Date().toISOString(),
        });
    }
});
module.exports = router;
//# sourceMappingURL=health.routes.js.map