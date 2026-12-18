"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { z } = require("zod");
const slugSchema = z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Slug is required")
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens");
const createCategorySchema = z.object({
    name: z.string().trim().min(1, "Category name is required"),
    slug: slugSchema.optional(),
    description: z.string().trim().optional().default(""),
    bannerUrl: z.string().trim().optional().default(""),
    sortOrder: z.coerce.number().int().optional().default(0),
    isActive: z.boolean().optional().default(true),
});
const updateCategorySchema = z.object({
    name: z.string().trim().min(1).optional(),
    slug: slugSchema.optional(),
    description: z.string().trim().optional(),
    bannerUrl: z.string().trim().optional(),
    sortOrder: z.coerce.number().int().optional(),
    isActive: z.boolean().optional(),
});
module.exports = {
    createCategorySchema,
    updateCategorySchema,
};
//# sourceMappingURL=categories.validation.js.map