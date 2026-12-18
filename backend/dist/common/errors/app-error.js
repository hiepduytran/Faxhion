"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class AppError extends Error {
    statusCode;
    error;
    isOperational;
    constructor(statusCode, message, error = "Error") {
        super(message);
        this.statusCode = statusCode;
        this.error = error;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}
module.exports = { AppError };
//# sourceMappingURL=app-error.js.map