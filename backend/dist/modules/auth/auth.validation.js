"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { z } = require("zod");
const signupSchema = z.object({
    username: z.string().trim().min(2, "Username must be at least 2 characters"),
    email: z.string().trim().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    phoneNumber: z.union([z.string(), z.number()]).transform((v) => String(v).trim()).optional(),
    address: z.string().trim().optional(),
});
const loginSchema = z.object({
    email: z.string().trim().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});
const forgotPasswordSchema = z.object({
    email: z.string().trim().email("Invalid email address"),
});
const resetPasswordSchema = z.object({
    email: z.string().trim().email("Invalid email address"),
    code: z.string().trim().length(6, "OTP code must be 6 digits"),
    newPassword: z.string().min(6, "New password must be at least 6 characters"),
});
module.exports = {
    signupSchema,
    loginSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
};
//# sourceMappingURL=auth.validation.js.map