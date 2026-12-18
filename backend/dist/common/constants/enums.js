"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ROLES = Object.freeze({
    CUSTOMER: "CUSTOMER",
    SELLER: "SELLER",
    ADMIN: "ADMIN",
});
const SHOP_STATUS = Object.freeze({
    PENDING: "PENDING",
    ACTIVE: "ACTIVE",
    SUSPENDED: "SUSPENDED",
});
const PAYOUT_STATUS = Object.freeze({
    PENDING: "PENDING",
    PAID: "PAID",
    REJECTED: "REJECTED",
});
const ORDER_STATUS = Object.freeze({
    PENDING: "pending",
    CONFIRMED: "confirmed",
    PROCESSING: "processing",
    SHIPPED: "shipped",
    DELIVERED: "delivered",
    COMPLETED: "completed",
    CANCELLED: "cancelled",
    REFUNDED: "refunded",
});
const PAYMENT_METHOD = Object.freeze({
    COD: "COD",
    PAYPAL: "PAYPAL",
    VNPAY: "VNPAY",
    MOMO: "MOMO",
    VIETQR: "VIETQR",
});
const PAYMENT_STATUS = Object.freeze({
    UNPAID: "unpaid",
    PAID: "paid",
    REFUNDED: "refunded",
});
const SHIPPING_CARRIER = Object.freeze({
    STANDARD: "STANDARD",
    EXPRESS: "EXPRESS",
});
const RETURN_STATUS = Object.freeze({
    REQUESTED: "REQUESTED",
    APPROVED: "APPROVED",
    REJECTED: "REJECTED",
    COMPLETED: "COMPLETED",
});
const DISCOUNT_TYPE = Object.freeze({
    PERCENT: "PERCENT",
    FIXED: "FIXED",
});
const COUPON_SCOPE = Object.freeze({
    PLATFORM: "PLATFORM",
    SHOP: "SHOP",
    FREESHIP: "FREESHIP",
});
const PRODUCT_CATEGORIES = Object.freeze({
    MEN: "men",
    WOMEN: "women",
    KID: "kid",
});
const PRODUCT_SIZES = Object.freeze(["S", "M", "L", "XL", "XXL"]);
const PRODUCT_COLORS = Object.freeze(["Default", "Black", "White", "Navy", "Beige"]);
module.exports = {
    ROLES,
    SHOP_STATUS,
    PAYOUT_STATUS,
    ORDER_STATUS,
    PAYMENT_METHOD,
    PAYMENT_STATUS,
    SHIPPING_CARRIER,
    RETURN_STATUS,
    DISCOUNT_TYPE,
    COUPON_SCOPE,
    PRODUCT_CATEGORIES,
    PRODUCT_SIZES,
    PRODUCT_COLORS,
};
//# sourceMappingURL=enums.js.map