"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { z } = require("zod");
const { ROLES } = require("../../common/constants/enums");
const adminUpdateUserSchema = z.object({
    isActive: z.boolean().optional(),
    role: z.enum(Object.values(ROLES)).optional(),
});
const updateProfileSchema = z.object({
    username: z.string().trim().min(2, "Username must be at least 2 characters").optional(),
    email: z.string().trim().email("Invalid email address").optional(),
    avatar_url: z.string().trim().url("Invalid avatar URL").optional().or(z.literal("")),
    password: z.string().min(6, "Password must be at least 6 characters").optional().or(z.literal("")),
    phoneNumber: z.union([z.string(), z.number()]).transform((v) => String(v).trim()).optional(),
    address: z.string().trim().optional(),
});
const updateCheckoutInfoSchema = z.object({
    phoneNumber: z.union([z.string(), z.number()]).transform((v) => String(v).trim()),
    address: z.string().trim().min(1, "Address is required"),
    clearCart: z.boolean().optional().default(true),
});
const addressSchema = z.object({
    label: z.string().trim().min(1).optional().default("Home"),
    recipientName: z.string().trim().min(1, "Recipient name is required"),
    phoneNumber: z.union([z.string(), z.number()]).transform((v) => String(v).trim()),
    street: z.string().trim().min(1, "Street address is required"),
    ward: z.string().trim().optional().default(""),
    district: z.string().trim().optional().default(""),
    city: z.string().trim().min(1, "City/Province is required"),
    isDefault: z.boolean().optional().default(false),
});
module.exports = {
    updateProfileSchema,
    updateCheckoutInfoSchema,
    addressSchema,
    adminUpdateUserSchema,
};
//# sourceMappingURL=users.validation.js.map