"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { prisma } = require("../../config/database");
const { ROLES, SHOP_STATUS, PAYOUT_STATUS } = require("../../common/constants/enums");
const { toApiProduct, toApiOrder } = require("../../common/utils/serializers");
const { notifyUser } = require("../notifications/notifications.service");
const { AppError } = require("../../common/errors/app-error");
function slugify(text) {
    return String(text || "shop")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 50);
}
function toApiShop(shop) {
    return shop ? { ...shop, _id: shop.id } : null;
}
async function listActiveShops() {
    const shops = await prisma.shop.findMany({
        where: { status: SHOP_STATUS.ACTIVE },
        orderBy: { createdAt: "desc" },
    });
    return shops.map(toApiShop);
}
async function getShopStorefront(slug) {
    const shop = await prisma.shop.findUnique({ where: { slug } });
    if (!shop || shop.status !== SHOP_STATUS.ACTIVE) {
        throw new AppError(404, "Shop not found", "Not Found");
    }
    const products = await prisma.product.findMany({
        where: { shopId: shop.id, isActive: true },
        orderBy: { createdAt: "desc" },
    });
    return {
        shop: toApiShop(shop),
        products: products.map(toApiProduct),
    };
}
async function registerShop(user, { name, description, logoUrl }) {
    const existing = await prisma.shop.findUnique({ where: { ownerId: user.id } });
    if (existing) {
        throw new AppError(409, "You already have a registered shop", "Conflict");
    }
    let slug = slugify(name);
    const slugTaken = await prisma.shop.findUnique({ where: { slug } });
    if (slugTaken) {
        slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }
    const created = await prisma.shop.create({
        data: {
            ownerId: user.id,
            ownerName: user.username,
            name,
            slug,
            description: description || "",
            logoUrl: logoUrl || "",
            commissionRate: 0.1,
            status: user.role === ROLES.ADMIN ? SHOP_STATUS.ACTIVE : SHOP_STATUS.PENDING,
        },
    });
    return toApiShop(created);
}
async function getMyShopDashboard(userId) {
    const shop = await prisma.shop.findUnique({ where: { ownerId: userId } });
    if (!shop) {
        return { shop: null, products: [], orders: [], payouts: [] };
    }
    const [products, orders, payouts] = await Promise.all([
        prisma.product.findMany({
            where: { shopId: shop.id, isActive: true },
            orderBy: { createdAt: "desc" },
        }),
        prisma.order.findMany({
            where: { shopId: shop.id },
            orderBy: { createdAt: "desc" },
        }),
        prisma.payoutRequest.findMany({
            where: { shopId: shop.id },
            orderBy: { createdAt: "desc" },
        }),
    ]);
    return {
        shop: toApiShop(shop),
        products: products.map(toApiProduct),
        orders: orders.map(toApiOrder),
        payouts: payouts.map((p) => ({ ...p, _id: p.id })),
    };
}
async function requestPayout(userId, { amount, bankInfo }) {
    const payout = await prisma.$transaction(async (tx) => {
        const shop = await tx.shop.findUnique({ where: { ownerId: userId } });
        if (!shop || shop.status !== SHOP_STATUS.ACTIVE) {
            throw new AppError(403, "Active shop required to request payout", "Forbidden");
        }
        if (shop.balance < amount) {
            throw new AppError(400, `Insufficient wallet balance (available: $${shop.balance})`, "Bad Request");
        }
        await tx.shop.update({
            where: { id: shop.id },
            data: { balance: { decrement: amount } },
        });
        return tx.payoutRequest.create({
            data: {
                shopId: shop.id,
                shopName: shop.name,
                amount,
                bankInfo,
                status: PAYOUT_STATUS.PENDING,
            },
        });
    });
    return { ...payout, _id: payout.id };
}
async function listAllShopsAdmin() {
    const [shops, payouts] = await Promise.all([
        prisma.shop.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.payoutRequest.findMany({ orderBy: { createdAt: "desc" } }),
    ]);
    return {
        shops: shops.map(toApiShop),
        payouts: payouts.map((p) => ({ ...p, _id: p.id })),
    };
}
async function updateShopStatusAdmin(shopId, { status, commissionRate }) {
    const shop = await prisma.shop.findUnique({ where: { id: shopId } });
    if (!shop) {
        throw new AppError(404, "Shop not found", "Not Found");
    }
    const updated = await prisma.shop.update({
        where: { id: shopId },
        data: {
            status,
            ...(commissionRate !== undefined ? { commissionRate } : {}),
        },
    });
    // Promote owner to SELLER when shop is approved (unless already ADMIN)
    if (status === SHOP_STATUS.ACTIVE) {
        const owner = await prisma.user.findUnique({ where: { id: shop.ownerId } });
        if (owner && owner.role === ROLES.CUSTOMER) {
            await prisma.user.update({
                where: { id: owner.id },
                data: { role: ROLES.SELLER },
            });
        }
    }
    await notifyUser(shop.ownerId, {
        title: `Shop Status: ${status}`,
        message: `Your shop "${shop.name}" status has been updated to ${status}.`,
        type: "SHOP",
        link: "/seller/dashboard",
    });
    return toApiShop(updated);
}
async function processPayoutAdmin(payoutId, { status, adminNote }) {
    const updated = await prisma.$transaction(async (tx) => {
        const payout = await tx.payoutRequest.findUnique({ where: { id: payoutId } });
        if (!payout) {
            throw new AppError(404, "Payout request not found", "Not Found");
        }
        if (payout.status !== PAYOUT_STATUS.PENDING) {
            throw new AppError(400, "Payout request already processed", "Bad Request");
        }
        if (status === PAYOUT_STATUS.REJECTED) {
            await tx.shop.update({
                where: { id: payout.shopId },
                data: { balance: { increment: payout.amount } },
            });
        }
        return tx.payoutRequest.update({
            where: { id: payoutId },
            data: {
                status,
                adminNote: adminNote || "",
                processedAt: new Date(),
            },
        });
    });
    const shop = await prisma.shop.findUnique({ where: { id: updated.shopId } });
    if (shop) {
        await notifyUser(shop.ownerId, {
            title: `Payout ${status}`,
            message: `Your payout request of $${updated.amount} has been ${status.toLowerCase()}.`,
            type: "PAYOUT",
            link: "/seller/dashboard",
        });
    }
    return { ...updated, _id: updated.id };
}
module.exports = {
    listActiveShops,
    getShopStorefront,
    registerShop,
    getMyShopDashboard,
    requestPayout,
    listAllShopsAdmin,
    updateShopStatusAdmin,
    processPayoutAdmin,
};
//# sourceMappingURL=shops.service.js.map