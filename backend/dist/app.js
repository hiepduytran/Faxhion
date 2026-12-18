"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const { env } = require("./config/env");
const { setupSwagger } = require("./config/swagger");
const { apiRateLimiter } = require("./common/middlewares/rate-limit.middleware");
const { notFoundHandler, errorHandler, } = require("./common/middlewares/error.middleware");
const apiV1Routes = require("./routes");
const app = express();
// Trust first reverse proxy (Render / Nginx / Cloudflare) for accurate rate-limit IPs & secure cookies
app.set("trust proxy", 1);
// Security & HTTP middlewares
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
}));
app.use(cors({
    origin(origin, callback) {
        if (!origin || env.corsOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
}));
app.use(morgan(env.isProduction ? "combined" : "dev"));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
// Swagger OpenAPI docs
setupSwagger(app);
// Root info route
app.get("/", (_req, res) => {
    res.json({
        success: true,
        name: "Faxhion E-Commerce API",
        version: "2.0.0",
        docs: "/api/docs",
        health: "/api/v1/health",
    });
});
// Versioned API routes
app.use("/api/v1", apiRateLimiter, apiV1Routes);
// 404 & Global Error Handler
app.use(notFoundHandler);
app.use(errorHandler);
module.exports = { app };
//# sourceMappingURL=app.js.map