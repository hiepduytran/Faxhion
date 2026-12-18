"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const jwt = require("jsonwebtoken");
const { env } = require("../../config/env");
const { AppError } = require("../errors/app-error");
function extractToken(req) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
        return authHeader.slice(7).trim();
    }
    const legacyToken = req.header("auth-token");
    if (legacyToken) {
        return legacyToken.trim();
    }
    return null;
}
function authenticate(req, _res, next) {
    const token = extractToken(req);
    if (!token) {
        return next(new AppError(401, "Authentication required", "Unauthorized"));
    }
    try {
        const payload = jwt.verify(token, env.jwt.accessSecret);
        req.user = {
            id: payload.sub || payload.user?.id,
            username: payload.username || payload.user?.username,
            email: payload.email,
            role: payload.role || "CUSTOMER",
        };
        if (!req.user.id) {
            return next(new AppError(401, "Invalid token payload", "Unauthorized"));
        }
        return next();
    }
    catch (err) {
        if (err.name === "TokenExpiredError") {
            return next(new AppError(401, "Access token expired", "Unauthorized"));
        }
        return next(new AppError(401, "Invalid access token", "Unauthorized"));
    }
}
module.exports = { authenticate };
//# sourceMappingURL=auth.middleware.js.map