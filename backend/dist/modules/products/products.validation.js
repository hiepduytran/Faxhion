"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { z } = require("zod");
const { PRODUCT_SIZES } = require("../../common/constants/enums");
const variantSchema = z.object({
    sku: z.string().trim().min(1).optional(),
    color: z.string().trim().min(1).default("Default"),
    size: z.string().trim().min(1).default("M"),
    stock: z.coerce.number().int().min(0).default(20),
    price: z.preprocess((v) => (v === "" || v === null || v === undefined ? null : Number(v)), z.number().min(0).nullable().optional()),
});
const createProductSchema = z.object({
    name: z.string().trim().min(1, "Product name is required"),
    image: z.string().trim().min(1, "Product image URL is required"),
    images: z.array(z.string().trim().min(1)).optional(),
    category: z.string().trim().toLowerCase().min(1, "Category is required"),
    sizes: z.array(z.enum(PRODUCT_SIZES)).optional(),
    variants: z.array(variantSchema).optional(),
    stock: z.coerce.number().int().min(0, "Stock must be >= 0").optional().default(100),
    new_price: z.coerce.number().min(0, "Offer price must be >= 0"),
    old_price: z.coerce.number().min(0, "Price must be >= 0"),
    description: z.string().trim().optional().default(""),
});
const listProductsQuerySchema = z.object({
    category: z.string().trim().toLowerCase().optional(),
    search: z.string().trim().optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    minRating: z.coerce.number().min(0).max(5).optional(),
    sort: z
        .enum(["default", "newest", "price_asc", "price_desc", "best_selling", "top_rated"])
        .optional()
        .default("default"),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
});
const searchProductsQuerySchema = z.object({
    q: z.string().trim().optional().default(""),
});
const updateProductSchema = z.object({
    name: z.string().trim().min(1).optional(),
    image: z.string().trim().min(1).optional(),
    images: z.array(z.string().trim().min(1)).optional(),
    category: z.string().trim().toLowerCase().min(1).optional(),
    sizes: z.array(z.enum(PRODUCT_SIZES)).optional(),
    variants: z.array(variantSchema).optional(),
    stock: z.coerce.number().int().min(0).optional(),
    new_price: z.coerce.number().min(0).optional(),
    old_price: z.coerce.number().min(0).optional(),
    description: z.string().trim().optional(),
});
const bulkImportSchema = z.object({
    items: z.array(createProductSchema).min(1).max(200),
});
module.exports = {
    createProductSchema,
    updateProductSchema,
    bulkImportSchema,
    listProductsQuerySchema,
    searchProductsQuerySchema,
};
//# sourceMappingURL=products.validation.js.map