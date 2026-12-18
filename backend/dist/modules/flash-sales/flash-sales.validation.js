"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { z } = require("zod");
const flashSaleItemSchema = z.object({
    productId: z.coerce.number().int().min(1),
    salePrice: z.coerce.number().min(0),
    stockLimit: z.coerce.number().int().min(1).default(20),
    maxPerUser: z.coerce.number().int().min(1).default(2),
});
const createFlashSaleSchema = z.object({
    title: z.string().trim().min(2, "Title is required"),
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date(),
    isActive: z.boolean().optional().default(true),
    items: z.array(flashSaleItemSchema).min(1, "At least one product is required"),
});
const toggleFlashSaleSchema = z.object({
    isActive: z.boolean(),
});
module.exports = {
    createFlashSaleSchema,
    toggleFlashSaleSchema,
};
//# sourceMappingURL=flash-sales.validation.js.map