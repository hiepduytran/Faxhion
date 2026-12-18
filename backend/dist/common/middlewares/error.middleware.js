"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { ZodError } = require("zod");
const multer = require("multer");
const { Prisma } = require("@prisma/client");
const { AppError } = require("../errors/app-error");
function notFoundHandler(req, _res, next) {
    next(new AppError(404, `Route ${req.method} ${req.originalUrl} not found`, "Not Found"));
}
function errorHandler(err, req, res, _next) {
    let statusCode = 500;
    let message = "Internal server error";
    let error = "Internal Server Error";
    if (err instanceof AppError) {
        statusCode = err.statusCode;
        message = err.message;
        error = err.error;
    }
    else if (err instanceof ZodError) {
        statusCode = 400;
        error = "Validation Error";
        message = err.issues.map((issue) => issue.path.length > 0 ? `${issue.path.join(".")}: ${issue.message}` : issue.message);
    }
    else if (err instanceof multer.MulterError) {
        statusCode = 400;
        error = "Upload Error";
        message = err.message;
    }
    else if (err instanceof Prisma.PrismaClientKnownRequestError) {
        switch (err.code) {
            case "P2002":
                statusCode = 409;
                error = "Conflict";
                message = "Duplicate value for unique field";
                break;
            case "P2025":
                statusCode = 404;
                error = "Not Found";
                message = "Requested record not found";
                break;
            case "P2003":
            case "P2023":
                statusCode = 400;
                error = "Bad Request";
                message = "Invalid reference or identifier format";
                break;
            default:
                statusCode = 400;
                error = "Database Error";
                message = `Database error (${err.code})`;
        }
    }
    else {
        console.error(`[Error] Unhandled error on ${req.method} ${req.originalUrl}:`, err);
    }
    res.status(statusCode).json({
        success: false,
        statusCode,
        message,
        error,
        path: req.originalUrl,
        timestamp: new Date().toISOString(),
    });
}
module.exports = { notFoundHandler, errorHandler };
//# sourceMappingURL=error.middleware.js.map