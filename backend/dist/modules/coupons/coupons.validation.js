"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { z } = require("zod");
const { DISCOUNT_TYPE, COUPON_SCOPE } = require("../../common/constants/enums");
const createCouponSchema = z.object({
    code: z
        .string()
        .trim()
        .min(3, "Coupon code must be at least 3 characters")
        .max(32)
        .transform((v) => v.toUpperCase()),
    description: z.string().trim().optional().default(""),
    scope: z.enum(Object.values(COUPON_SCOPE)).optional().default(COUPON_SCOPE.PLATFORM),
    shopId: z.string().trim().nullable().optional(),
    discountType: z.enum(Object.values(DISCOUNT_TYPE)).default(DISCOUNT_TYPE.PERCENT),
    discountValue: z.coerce.number().positive("Discount value must be > 0"),
    minOrderAmount: z.coerce.number().min(0).optional().default(0),
    maxDiscountAmount: z.preprocess((v) => (v === "" || v === null || v === undefined ? null : Number(v)), z.number().positive().nullable().optional()),
    usageLimit: z.preprocess((v) => (v === "" || v === null || v === undefined ? null : Number(v)), z.number().int().positive().nullable().optional()),
    expiresAt: z.preprocess((v) => (v === "" || v === null || v === undefined ? null : new Date(v)), z.date().nullable().optional()),
    isActive: z.boolean().optional().default(true),
});
const updateCouponSchema = z.object({
    description: z.string().trim().optional(),
    discountType: z.enum(Object.values(DISCOUNT_TYPE)).optional(),
    discountValue: z.coerce.number().positive().optional(),
    minOrderAmount: z.coerce.number().min(0).optional(),
    maxDiscountAmount: z.preprocess((v) => (v === "" || v === null || v === undefined ? null : Number(v)), z.number().positive().nullable().optional()),
    usageLimit: z.preprocess((v) => (v === "" || v === null || v === undefined ? null : Number(v)), z.number().int().positive().nullable().optional()),
    expiresAt: z.preprocess((v) => (v === "" || v === null || v === undefined ? null : new Date(v)), z.date().nullable().optional()),
    isActive: z.boolean().optional(),
});
const validateCouponSchema = z.object({
    code: z
        .string()
        .trim()
        .min(1, "Promo code is required")
        .transform((v) => v.toUpperCase()),
    subtotal: z.coerce.number().min(0),
});
module.exports = {
    createCouponSchema,
    updateCouponSchema,
    validateCouponSchema,
};
//# sourceMappingURL=coupons.validation.js.map