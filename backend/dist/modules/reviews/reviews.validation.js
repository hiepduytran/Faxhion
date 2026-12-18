"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { z } = require("zod");
const createReviewSchema = z.object({
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().trim().min(1, "Comment is required"),
    images: z.array(z.string().trim().min(1)).max(4).optional().default([]),
});
const approveReviewSchema = z.object({
    approved: z.preprocess((val) => {
        if (val === "true")
            return true;
        if (val === "false")
            return false;
        return val;
    }, z.boolean()),
});
const replyReviewSchema = z.object({
    reply: z.string().trim().min(1, "Reply cannot be empty"),
});
module.exports = {
    createReviewSchema,
    approveReviewSchema,
    replyReviewSchema,
};
//# sourceMappingURL=reviews.validation.js.map