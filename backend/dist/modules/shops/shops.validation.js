"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { z } = require("zod");
const { SHOP_STATUS, PAYOUT_STATUS } = require("../../common/constants/enums");
const registerShopSchema = z.object({
    name: z.string().trim().min(2, "Shop name must be at least 2 characters").max(60),
    description: z.string().trim().optional().default(""),
    logoUrl: z.string().trim().optional().default(""),
});
const updateShopStatusSchema = z.object({
    status: z.enum(Object.values(SHOP_STATUS)),
    commissionRate: z.coerce.number().min(0).max(0.5).optional(),
});
const createPayoutSchema = z.object({
    amount: z.coerce.number().positive("Payout amount must be > 0"),
    bankInfo: z.string().trim().min(5, "Bank account info is required"),
});
const processPayoutSchema = z.object({
    status: z.enum([PAYOUT_STATUS.PAID, PAYOUT_STATUS.REJECTED]),
    adminNote: z.string().trim().optional().default(""),
});
module.exports = {
    registerShopSchema,
    updateShopStatusSchema,
    createPayoutSchema,
    processPayoutSchema,
};
//# sourceMappingURL=shops.validation.js.map