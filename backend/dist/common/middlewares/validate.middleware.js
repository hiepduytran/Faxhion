"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { AppError } = require("../errors/app-error");
function validate(schema, target = "body") {
    return (req, _res, next) => {
        const result = schema.safeParse(req[target]);
        if (!result.success) {
            const messages = result.error.issues.map((issue) => {
                const path = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
                return `${path}${issue.message}`;
            });
            return next(new AppError(400, messages, "Validation Error"));
        }
        req[target] = result.data;
        return next();
    };
}
module.exports = { validate };
//# sourceMappingURL=validate.middleware.js.map