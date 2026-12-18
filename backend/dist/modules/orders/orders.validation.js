"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { z } = require("zod");
const { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS, SHIPPING_CARRIER, RETURN_STATUS, } = require("../../common/constants/enums");
const orderProductSchema = z.object({
    productId: z.coerce.number().int().min(1),
    quantity: z.coerce.number().int().min(1),
    size: z.string().trim().optional().default("M"),
    color: z.string().trim().optional().default("Default"),
});
const vatInvoiceSchema = z
    .object({
    companyName: z.string().trim().min(1),
    taxCode: z.string().trim().min(5),
    companyAddress: z.string().trim().min(3),
    email: z.string().trim().email(),
})
    .optional();
const createOrderSchema = z.object({
    products: z.array(orderProductSchema).min(1, "Order must contain at least one product"),
    address: z.string().trim().min(1, "Address is required"),
    phoneNumber: z.union([z.string(), z.number()]).transform((v) => String(v).trim()),
    paymentMethod: z.enum(Object.values(PAYMENT_METHOD)).optional().default(PAYMENT_METHOD.PAYPAL),
    paymentStatus: z.enum(Object.values(PAYMENT_STATUS)).optional(),
    paymentTransactionId: z.string().trim().optional(),
    shippingCarrier: z
        .enum(Object.values(SHIPPING_CARRIER))
        .optional()
        .default(SHIPPING_CARRIER.STANDARD),
    couponCode: z
        .string()
        .trim()
        .transform((v) => v.toUpperCase())
        .optional(),
    freeshipCouponCode: z
        .string()
        .trim()
        .transform((v) => v.toUpperCase())
        .optional(),
    purchasedCartKeys: z.array(z.string().trim().min(1)).optional(),
    vatInvoice: vatInvoiceSchema,
});
const updateOrderStatusSchema = z.object({
    status: z.enum(Object.values(ORDER_STATUS)),
    paymentStatus: z.enum(Object.values(PAYMENT_STATUS)).optional(),
    trackingCode: z.string().trim().optional(),
    note: z.string().trim().optional(),
});
const cancelOrderSchema = z.object({
    reason: z.string().trim().min(3, "Please provide a reason for cancellation"),
});
const requestReturnSchema = z.object({
    reason: z.string().trim().min(5, "Please explain why you want to return this order"),
    evidenceImages: z.array(z.string().trim().min(1)).max(5).optional().default([]),
});
const resolveReturnSchema = z.object({
    status: z.enum([
        RETURN_STATUS.APPROVED,
        RETURN_STATUS.REJECTED,
        RETURN_STATUS.COMPLETED,
    ]),
    adminNote: z.string().trim().optional().default(""),
});
const paymentWebhookSchema = z.object({
    orderCode: z.string().trim().min(1),
    transactionId: z.string().trim().min(1),
    status: z.enum(["PAID", "FAILED"]),
    amount: z.coerce.number().min(0).optional(),
});
const openDisputeSchema = z.object({
    reason: z.string().trim().min(5, "Please explain the dispute reason"),
});
const resolveDisputeSchema = z.object({
    decision: z.enum(["REFUND_CUSTOMER", "RELEASE_SELLER"]),
    note: z.string().trim().optional().default(""),
});
module.exports = {
    createOrderSchema,
    updateOrderStatusSchema,
    cancelOrderSchema,
    requestReturnSchema,
    resolveReturnSchema,
    openDisputeSchema,
    resolveDisputeSchema,
    paymentWebhookSchema,
};
//# sourceMappingURL=orders.validation.js.map