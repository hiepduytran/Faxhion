"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function sanitizeText(value) {
    if (typeof value !== "string")
        return "";
    return value
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
        .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
        .replace(/<[^>]+>/g, "")
        .replace(/javascript:/gi, "")
        .replace(/on\w+\s*=/gi, "")
        .trim();
}
module.exports = { sanitizeText };
//# sourceMappingURL=sanitize.js.map