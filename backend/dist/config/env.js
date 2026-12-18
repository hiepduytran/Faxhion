"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv = require("dotenv");
const path = require("path");
dotenv.config({ path: path.resolve(process.cwd(), ".env") });
const env = {
    port: Number(process.env.PORT) || 4000,
    nodeEnv: process.env.NODE_ENV || "development",
    isProduction: process.env.NODE_ENV === "production",
    appBaseUrl: (process.env.APP_BASE_URL || "http://localhost:4000").replace(/\/$/, ""),
    databaseUrl: process.env.DATABASE_URL || process.env.MONGODB_URI || "",
    redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
    enableWorker: process.env.RUN_WORKER !== "false",
    atlasSourceUri: process.env.ATLAS_SOURCE_URI || "",
    paymentWebhookSecret: process.env.PAYMENT_WEBHOOK_SECRET || "faxhion_dev_webhook_secret",
    jwt: {
        accessSecret: process.env.JWT_ACCESS_SECRET || "dev_access_secret_change_me",
        refreshSecret: process.env.JWT_REFRESH_SECRET || "dev_refresh_secret_change_me",
        accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
    },
    corsOrigins: (process.env.CORS_ORIGIN || "http://localhost:5173")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
    cloudinary: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
        apiKey: process.env.CLOUDINARY_API_KEY || "",
        apiSecret: process.env.CLOUDINARY_API_SECRET || "",
    },
};
function validateEnv() {
    if (!env.databaseUrl) {
        throw new Error("Missing required environment variable: DATABASE_URL");
    }
}
module.exports = { env, validateEnv };
//# sourceMappingURL=env.js.map