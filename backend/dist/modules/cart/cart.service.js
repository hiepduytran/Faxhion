"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { prisma } = require("../../config/database");
const { AppError } = require("../../common/errors/app-error");
function normalizeCartData(rawCart) {
    const normalized = {};
    if (!rawCart || typeof rawCart !== "object" || Array.isArray(rawCart)) {
        return normalized;
    }
    for (const [key, value] of Object.entries(rawCart)) {
        const qty = Number(value) || 0;
        if (qty > 0) {
            normalized[key] = qty;
        }
    }
    return normalized;
}
function buildCartKey({ itemKey, itemId, size, color }) {
    if (itemKey)
        return String(itemKey);
    if (itemId === undefined || itemId === null) {
        throw new AppError(400, "itemId or itemKey is required", "Bad Request");
    }
    if (size || color) {
        return `${itemId}::${size || "M"}::${color || "Default"}`;
    }
    return String(itemId);
}
async function getCart(userId) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { cartData: true },
    });
    if (!user) {
        throw new AppError(404, "User not found", "Not Found");
    }
    return normalizeCartData(user.cartData);
}
async function addItem(userId, payload) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { cartData: true },
    });
    if (!user) {
        throw new AppError(404, "User not found", "Not Found");
    }
    const cart = normalizeCartData(user.cartData);
    const key = buildCartKey(payload);
    cart[key] = (cart[key] || 0) + (payload.quantity || 1);
    await prisma.user.update({
        where: { id: userId },
        data: { cartData: cart, cartUpdatedAt: new Date() },
    });
    return cart;
}
async function mergeGuestCart(userId, guestItems = {}) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { cartData: true },
    });
    if (!user)
        throw new AppError(404, "User not found", "Not Found");
    const cart = normalizeCartData(user.cartData);
    const incoming = normalizeCartData(guestItems);
    for (const [key, qty] of Object.entries(incoming)) {
        cart[key] = (cart[key] || 0) + qty;
    }
    await prisma.user.update({
        where: { id: userId },
        data: { cartData: cart, cartUpdatedAt: new Date() },
    });
    return cart;
}
async function removeItem(userId, itemKey) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { cartData: true },
    });
    if (!user) {
        throw new AppError(404, "User not found", "Not Found");
    }
    const cart = normalizeCartData(user.cartData);
    const key = decodeURIComponent(String(itemKey));
    if (cart[key] && cart[key] > 1) {
        cart[key] -= 1;
    }
    else {
        delete cart[key];
    }
    await prisma.user.update({
        where: { id: userId },
        data: { cartData: cart, cartUpdatedAt: new Date() },
    });
    return cart;
}
async function clearCart(userId) {
    await prisma.user.update({
        where: { id: userId },
        data: { cartData: {}, cartUpdatedAt: null },
    });
    return {};
}
module.exports = {
    getCart,
    addItem,
    mergeGuestCart,
    removeItem,
    clearCart,
};
//# sourceMappingURL=cart.service.js.map