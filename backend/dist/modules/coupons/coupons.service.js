"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { prisma } = require("../../config/database");
const { DISCOUNT_TYPE, COUPON_SCOPE, SHOP_STATUS } = require("../../common/constants/enums");
const { AppError } = require("../../common/errors/app-error");
function toApiCoupon(coupon) {
    return { ...coupon, _id: coupon.id };
}
function calculateDiscount(coupon, subtotal) {
    let discount = 0;
    if (coupon.discountType === DISCOUNT_TYPE.PERCENT) {
        discount = (subtotal * coupon.discountValue) / 100;
        if (coupon.maxDiscountAmount != null && discount > coupon.maxDiscountAmount) {
            discount = coupon.maxDiscountAmount;
        }
    }
    else {
        discount = coupon.discountValue;
    }
    discount = Math.min(discount, subtotal);
    return Math.round(discount * 100) / 100;
}
function assertCouponUsable(coupon, subtotal) {
    if (!coupon || !coupon.isActive) {
        throw new AppError(404, "Invalid or inactive promo code", "Not Found");
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
        throw new AppError(400, "This promo code has expired", "Bad Request");
    }
    if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
        throw new AppError(400, "This promo code has reached its usage limit", "Bad Request");
    }
    if (subtotal < (coupon.minOrderAmount || 0)) {
        throw new AppError(400, `Minimum order amount of $${coupon.minOrderAmount} is required for this promo code`, "Bad Request");
    }
}
async function validateCouponForSubtotal(code, subtotal) {
    const normalizedCode = String(code || "").trim().toUpperCase();
    const coupon = await prisma.coupon.findUnique({
        where: { code: normalizedCode },
    });
    assertCouponUsable(coupon, subtotal);
    const discountAmount = calculateDiscount(coupon, subtotal);
    const finalTotal = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);
    return {
        coupon: toApiCoupon(coupon),
        discountAmount,
        finalTotal,
    };
}
async function listAllCoupons() {
    const coupons = await prisma.coupon.findMany({
        orderBy: { createdAt: "desc" },
    });
    return coupons.map(toApiCoupon);
}
async function createCoupon(payload) {
    if (payload.discountType === DISCOUNT_TYPE.PERCENT && payload.discountValue > 100) {
        throw new AppError(400, "Percentage discount cannot exceed 100%", "Bad Request");
    }
    const existing = await prisma.coupon.findUnique({ where: { code: payload.code } });
    if (existing) {
        throw new AppError(409, `Coupon "${payload.code}" already exists`, "Conflict");
    }
    const created = await prisma.coupon.create({ data: payload });
    return toApiCoupon(created);
}
async function updateCoupon(id, payload) {
    const existing = await prisma.coupon.findUnique({ where: { id } });
    if (!existing) {
        throw new AppError(404, "Coupon not found", "Not Found");
    }
    const nextType = payload.discountType || existing.discountType;
    const nextVal = payload.discountValue ?? existing.discountValue;
    if (nextType === DISCOUNT_TYPE.PERCENT && nextVal > 100) {
        throw new AppError(400, "Percentage discount cannot exceed 100%", "Bad Request");
    }
    const updated = await prisma.coupon.update({
        where: { id },
        data: payload,
    });
    return toApiCoupon(updated);
}
async function listSellerCoupons(userId) {
    const shop = await prisma.shop.findUnique({ where: { ownerId: userId } });
    if (!shop)
        return [];
    const coupons = await prisma.coupon.findMany({
        where: { shopId: shop.id },
        orderBy: { createdAt: "desc" },
    });
    return coupons.map(toApiCoupon);
}
async function createSellerCoupon(userId, payload) {
    const shop = await prisma.shop.findUnique({ where: { ownerId: userId } });
    if (!shop || shop.status !== SHOP_STATUS.ACTIVE) {
        throw new AppError(403, "Active shop required to create shop vouchers", "Forbidden");
    }
    return createCoupon({
        ...payload,
        scope: COUPON_SCOPE.SHOP,
        shopId: shop.id,
    });
}
async function deleteCoupon(id) {
    const deleted = await prisma.coupon.delete({ where: { id } });
    return toApiCoupon(deleted);
}
module.exports = {
    calculateDiscount,
    assertCouponUsable,
    validateCouponForSubtotal,
    listAllCoupons,
    listSellerCoupons,
    createCoupon,
    createSellerCoupon,
    updateCoupon,
    deleteCoupon,
};
//# sourceMappingURL=coupons.service.js.map