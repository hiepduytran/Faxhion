"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { prisma } = require("../../config/database");
const { toApiProduct } = require("../../common/utils/serializers");
const { AppError } = require("../../common/errors/app-error");
async function getActiveFlashSales() {
    const now = new Date();
    const sales = await prisma.flashSale.findMany({
        where: {
            isActive: true,
            startsAt: { lte: now },
            endsAt: { gte: now },
        },
        orderBy: { endsAt: "asc" },
    });
    if (sales.length === 0)
        return [];
    const productIds = Array.from(new Set(sales.flatMap((s) => s.items.map((item) => item.productId))));
    const products = await prisma.product.findMany({
        where: { productId: { in: productIds }, isActive: true },
    });
    const productMap = new Map(products.map((p) => [p.productId, toApiProduct(p)]));
    return sales.map((sale) => ({
        ...sale,
        _id: sale.id,
        items: sale.items
            .map((item) => ({
            ...item,
            product: productMap.get(item.productId) || null,
        }))
            .filter((item) => item.product !== null),
    }));
}
async function listAllFlashSales() {
    const sales = await prisma.flashSale.findMany({
        orderBy: { createdAt: "desc" },
    });
    return sales.map((s) => ({ ...s, _id: s.id }));
}
async function createFlashSale(payload) {
    if (new Date(payload.endsAt) <= new Date(payload.startsAt)) {
        throw new AppError(400, "End time must be after start time", "Bad Request");
    }
    const created = await prisma.flashSale.create({
        data: {
            title: payload.title,
            startsAt: payload.startsAt,
            endsAt: payload.endsAt,
            isActive: payload.isActive !== false,
            items: payload.items.map((item) => ({
                productId: item.productId,
                salePrice: item.salePrice,
                stockLimit: item.stockLimit,
                soldCount: 0,
                maxPerUser: item.maxPerUser || 2,
            })),
        },
    });
    return { ...created, _id: created.id };
}
async function toggleFlashSale(id, isActive) {
    const updated = await prisma.flashSale.update({
        where: { id },
        data: { isActive },
    });
    return { ...updated, _id: updated.id };
}
async function deleteFlashSale(id) {
    const deleted = await prisma.flashSale.delete({ where: { id } });
    return { ...deleted, _id: deleted.id };
}
module.exports = {
    getActiveFlashSales,
    listAllFlashSales,
    createFlashSale,
    toggleFlashSale,
    deleteFlashSale,
};
//# sourceMappingURL=flash-sales.service.js.map