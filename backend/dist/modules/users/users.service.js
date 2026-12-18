"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { prisma } = require("../../config/database");
const { toSafeUser, toApiProduct } = require("../../common/utils/serializers");
const { logAudit } = require("../audit-logs/audit-logs.service");
const { AppError } = require("../../common/errors/app-error");
async function getProfile(userId) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
        throw new AppError(404, "User not found", "Not Found");
    }
    return toSafeUser(user);
}
async function updateProfile(userId, payload) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
        throw new AppError(404, "User not found", "Not Found");
    }
    const data = {};
    if (payload.email && payload.email.toLowerCase() !== user.email) {
        const existing = await prisma.user.findUnique({
            where: { email: payload.email.toLowerCase() },
        });
        if (existing) {
            throw new AppError(409, "Email address is already in use", "Conflict");
        }
        data.email = payload.email.toLowerCase();
    }
    if (payload.username !== undefined)
        data.username = payload.username;
    if (payload.avatar_url !== undefined && payload.avatar_url !== "") {
        data.avatar_url = payload.avatar_url;
    }
    if (payload.phoneNumber !== undefined)
        data.phoneNumber = payload.phoneNumber;
    if (payload.address !== undefined)
        data.address = payload.address;
    if (payload.password && payload.password.trim().length > 0) {
        data.password = await bcrypt.hash(payload.password, 10);
        data.tokenVersion = { increment: 1 };
    }
    const updated = await prisma.user.update({
        where: { id: userId },
        data,
    });
    return toSafeUser(updated);
}
async function updateCheckoutInfo(userId, { phoneNumber, address, clearCart }) {
    const data = { phoneNumber, address };
    if (clearCart) {
        data.cartData = {};
    }
    const updated = await prisma.user.update({
        where: { id: userId },
        data,
    });
    return toSafeUser(updated);
}
// --- Address Book ---
async function listAddresses(userId) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { addresses: true },
    });
    if (!user)
        throw new AppError(404, "User not found", "Not Found");
    return user.addresses || [];
}
async function addAddress(userId, payload) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { addresses: true },
    });
    if (!user)
        throw new AppError(404, "User not found", "Not Found");
    const existing = Array.isArray(user.addresses) ? [...user.addresses] : [];
    const shouldBeDefault = payload.isDefault || existing.length === 0;
    const normalized = existing.map((addr) => ({
        ...addr,
        isDefault: shouldBeDefault ? false : addr.isDefault,
    }));
    const newAddr = {
        id: crypto.randomUUID(),
        label: payload.label || "Home",
        recipientName: payload.recipientName,
        phoneNumber: payload.phoneNumber,
        street: payload.street,
        ward: payload.ward || "",
        district: payload.district || "",
        city: payload.city,
        isDefault: shouldBeDefault,
    };
    normalized.push(newAddr);
    const updated = await prisma.user.update({
        where: { id: userId },
        data: {
            addresses: normalized,
            ...(shouldBeDefault
                ? {
                    address: [newAddr.street, newAddr.ward, newAddr.district, newAddr.city]
                        .filter(Boolean)
                        .join(", "),
                    phoneNumber: newAddr.phoneNumber,
                }
                : {}),
        },
        select: { addresses: true },
    });
    return updated.addresses;
}
async function deleteAddress(userId, addressId) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { addresses: true },
    });
    if (!user)
        throw new AppError(404, "User not found", "Not Found");
    const next = (user.addresses || []).filter((addr) => addr.id !== addressId);
    if (next.length > 0 && !next.some((a) => a.isDefault)) {
        next[0].isDefault = true;
    }
    const updated = await prisma.user.update({
        where: { id: userId },
        data: { addresses: next },
        select: { addresses: true },
    });
    return updated.addresses;
}
async function setDefaultAddress(userId, addressId) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { addresses: true },
    });
    if (!user)
        throw new AppError(404, "User not found", "Not Found");
    const found = (user.addresses || []).find((a) => a.id === addressId);
    if (!found)
        throw new AppError(404, "Address not found", "Not Found");
    const next = user.addresses.map((addr) => ({
        ...addr,
        isDefault: addr.id === addressId,
    }));
    const updated = await prisma.user.update({
        where: { id: userId },
        data: {
            addresses: next,
            address: [found.street, found.ward, found.district, found.city]
                .filter(Boolean)
                .join(", "),
            phoneNumber: found.phoneNumber,
        },
        select: { addresses: true },
    });
    return updated.addresses;
}
// --- Wishlist ---
async function getWishlist(userId) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { wishlist: true },
    });
    if (!user)
        throw new AppError(404, "User not found", "Not Found");
    const ids = user.wishlist || [];
    if (ids.length === 0) {
        return { wishlistIds: [], products: [] };
    }
    const products = await prisma.product.findMany({
        where: { productId: { in: ids }, isActive: true },
        orderBy: { productId: "asc" },
    });
    return {
        wishlistIds: ids,
        products: products.map(toApiProduct),
    };
}
async function toggleWishlist(userId, productId) {
    const numericId = Number(productId);
    if (Number.isNaN(numericId)) {
        throw new AppError(400, "Invalid product ID", "Bad Request");
    }
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { wishlist: true },
    });
    if (!user)
        throw new AppError(404, "User not found", "Not Found");
    const current = new Set(user.wishlist || []);
    let added = false;
    if (current.has(numericId)) {
        current.delete(numericId);
    }
    else {
        current.add(numericId);
        added = true;
    }
    const nextIds = Array.from(current);
    await prisma.user.update({
        where: { id: userId },
        data: { wishlist: nextIds },
    });
    return { wishlistIds: nextIds, added };
}
// --- Admin User Management & Self Account Anonymization ---
async function listUsersAdmin(search = "") {
    const where = search
        ? {
            OR: [
                { username: { contains: search, mode: "insensitive" } },
                { email: { contains: search, mode: "insensitive" } },
            ],
        }
        : {};
    const users = await prisma.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
    });
    return users.map((u) => ({
        ...toSafeUser(u),
        totalOrdersCount: u.totalOrdersCount || 0,
        cancelCount: u.cancelCount || 0,
        anonymizedAt: u.anonymizedAt || null,
    }));
}
async function adminUpdateUser(targetUserId, payload, adminActor, ip = "") {
    const existing = await prisma.user.findUnique({ where: { id: targetUserId } });
    if (!existing)
        throw new AppError(404, "User not found", "Not Found");
    const data = {};
    if (payload.isActive !== undefined) {
        data.isActive = payload.isActive;
        if (payload.isActive === false) {
            data.tokenVersion = { increment: 1 };
        }
    }
    if (payload.role !== undefined)
        data.role = payload.role;
    const updated = await prisma.user.update({
        where: { id: targetUserId },
        data,
    });
    await logAudit({
        actor: adminActor,
        action: "ADMIN_UPDATE_USER",
        targetType: "User",
        targetId: targetUserId,
        ip,
        metadata: {
            before: { isActive: existing.isActive, role: existing.role },
            after: { isActive: updated.isActive, role: updated.role },
        },
    });
    return toSafeUser(updated);
}
async function anonymizeMyAccount(userId) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user)
        throw new AppError(404, "User not found", "Not Found");
    const anonId = user.id.slice(-8);
    await prisma.user.update({
        where: { id: userId },
        data: {
            username: `Deleted User #${anonId}`,
            email: `deleted_${anonId}_${Date.now()}@anonymized.local`,
            phoneNumber: "",
            address: "",
            addresses: [],
            wishlist: [],
            cartData: {},
            isActive: false,
            anonymizedAt: new Date(),
            tokenVersion: { increment: 1 },
        },
    });
    return { anonymized: true };
}
module.exports = {
    getProfile,
    updateProfile,
    updateCheckoutInfo,
    listAddresses,
    addAddress,
    deleteAddress,
    setDefaultAddress,
    getWishlist,
    toggleWishlist,
    listUsersAdmin,
    adminUpdateUser,
    anonymizeMyAccount,
};
//# sourceMappingURL=users.service.js.map