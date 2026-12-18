"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { prisma } = require("../../config/database");
const { getNextSequence } = require("../../common/utils/sequence");
const { toApiProduct } = require("../../common/utils/serializers");
const { getCache, setCache, delCache } = require("../../common/redis/redis.service");
const { sanitizeText } = require("../../common/utils/sanitize");
const { logAudit } = require("../audit-logs/audit-logs.service");
const { PRODUCT_SIZES, ROLES, SHOP_STATUS } = require("../../common/constants/enums");
const { AppError } = require("../../common/errors/app-error");
const CACHE_KEYS = {
    NEW_COLLECTION: "faxhion:products:new_collection",
    POPULAR_WOMEN: "faxhion:products:popular_women",
};
function stripAccents(text) {
    return String(text || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d");
}
function buildSlug(name, id) {
    const base = name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60);
    return `${base || "product"}-${id}`;
}
function buildDefaultVariants(productId, sizes, totalStock) {
    const list = sizes?.length ? sizes : [...PRODUCT_SIZES];
    const perSize = Math.max(1, Math.floor((totalStock ?? 100) / list.length));
    return list.map((size) => ({
        sku: `FX-${productId}-DEF-${size}`,
        color: "Default",
        size,
        stock: perSize,
        price: null,
    }));
}
function resolveOrderBy(sort) {
    switch (sort) {
        case "newest":
            return [{ createdAt: "desc" }, { productId: "desc" }];
        case "price_asc":
            return [{ new_price: "asc" }];
        case "price_desc":
            return [{ new_price: "desc" }];
        case "best_selling":
            return [{ soldCount: "desc" }, { productId: "asc" }];
        case "top_rated":
            return [{ averageRating: "desc" }, { reviewCount: "desc" }];
        default:
            return [{ productId: "asc" }];
    }
}
async function listProducts(query = {}) {
    const where = { isActive: true };
    if (query.category) {
        where.category = query.category;
    }
    if (query.search) {
        where.name = { contains: query.search, mode: "insensitive" };
    }
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
        where.new_price = {};
        if (query.minPrice !== undefined)
            where.new_price.gte = query.minPrice;
        if (query.maxPrice !== undefined)
            where.new_price.lte = query.maxPrice;
    }
    if (query.minRating !== undefined && query.minRating > 0) {
        where.averageRating = { gte: query.minRating };
    }
    const orderBy = resolveOrderBy(query.sort);
    if (query.page && query.limit) {
        const skip = (query.page - 1) * query.limit;
        const [total, items] = await Promise.all([
            prisma.product.count({ where }),
            prisma.product.findMany({
                where,
                orderBy,
                skip,
                take: query.limit,
            }),
        ]);
        return {
            products: items.map(toApiProduct),
            pagination: {
                page: query.page,
                limit: query.limit,
                total,
                totalPages: Math.max(1, Math.ceil(total / query.limit)),
            },
        };
    }
    const products = await prisma.product.findMany({
        where,
        orderBy,
    });
    return {
        products: products.map(toApiProduct),
        pagination: null,
    };
}
async function getSuggestions(q) {
    if (!q || q.length < 1)
        return [];
    const items = await prisma.product.findMany({
        where: {
            isActive: true,
            name: { contains: q, mode: "insensitive" },
        },
        orderBy: [{ soldCount: "desc" }, { productId: "asc" }],
        take: 6,
    });
    return items.map((p) => ({
        id: p.productId,
        name: p.name,
        image: p.image,
        new_price: p.new_price,
        category: p.category,
    }));
}
async function getNewCollection() {
    const cached = await getCache(CACHE_KEYS.NEW_COLLECTION);
    if (cached)
        return cached;
    const products = await prisma.product.findMany({
        where: { isActive: true },
        orderBy: { productId: "asc" },
    });
    const result = products.slice(1).slice(-8).map(toApiProduct);
    await setCache(CACHE_KEYS.NEW_COLLECTION, result, 60);
    return result;
}
async function getPopularInWomen() {
    const cached = await getCache(CACHE_KEYS.POPULAR_WOMEN);
    if (cached)
        return cached;
    const products = await prisma.product.findMany({
        where: { isActive: true, category: "women" },
        orderBy: { productId: "asc" },
        take: 4,
    });
    const result = products.map(toApiProduct);
    await setCache(CACHE_KEYS.POPULAR_WOMEN, result, 60);
    return result;
}
async function searchProducts(query) {
    if (!query) {
        return [];
    }
    const products = await prisma.product.findMany({
        where: { isActive: true },
        orderBy: { productId: "asc" },
    });
    const needle = stripAccents(query);
    return products
        .filter((p) => stripAccents(p.name).includes(needle))
        .map(toApiProduct);
}
async function getProductById(productId) {
    const numericId = Number(productId);
    if (Number.isNaN(numericId)) {
        throw new AppError(400, "Invalid product ID", "Bad Request");
    }
    const product = await prisma.product.findFirst({
        where: { productId: numericId, isActive: true },
    });
    if (!product) {
        throw new AppError(404, "Product not found", "Not Found");
    }
    return toApiProduct(product);
}
async function createProduct(payload, actor) {
    let shopId = null;
    let shopName = "Faxhion Official";
    if (actor) {
        const shop = await prisma.shop.findUnique({ where: { ownerId: actor.id } });
        if (actor.role === ROLES.SELLER) {
            if (!shop || shop.status !== SHOP_STATUS.ACTIVE) {
                throw new AppError(403, "Your shop must be active to publish products", "Forbidden");
            }
            shopId = shop.id;
            shopName = shop.name;
        }
        else if (shop && shop.status === SHOP_STATUS.ACTIVE) {
            shopId = shop.id;
            shopName = shop.name;
        }
    }
    const lastProduct = await prisma.product.findFirst({
        orderBy: { productId: "desc" },
        select: { productId: true },
    });
    const nextId = await getNextSequence("productId", lastProduct?.productId || 0);
    const sizes = payload.sizes?.length ? payload.sizes : [...PRODUCT_SIZES];
    const variants = payload.variants?.length
        ? payload.variants.map((v, idx) => ({
            sku: v.sku ||
                `FX-${nextId}-${v.color.toUpperCase().slice(0, 3)}-${v.size}-${idx + 1}`,
            color: v.color || "Default",
            size: v.size || "M",
            stock: Number(v.stock) || 0,
            price: v.price ?? null,
        }))
        : buildDefaultVariants(nextId, sizes, payload.stock ?? 100);
    const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
    const product = await prisma.product.create({
        data: {
            productId: nextId,
            slug: buildSlug(payload.name, nextId),
            shopId,
            shopName,
            name: payload.name,
            image: payload.image,
            images: payload.images?.length ? payload.images : [payload.image],
            category: payload.category,
            sizes: Array.from(new Set(variants.map((v) => v.size))),
            variants,
            stock: totalStock,
            new_price: payload.new_price,
            old_price: payload.old_price,
            description: payload.description || "",
            isActive: true,
            deletedAt: null,
        },
    });
    await delCache(CACHE_KEYS.NEW_COLLECTION, CACHE_KEYS.POPULAR_WOMEN);
    return toApiProduct(product);
}
async function updateProduct(productId, payload, actor) {
    const numericId = Number(productId);
    if (Number.isNaN(numericId)) {
        throw new AppError(400, "Invalid product ID", "Bad Request");
    }
    const existing = await prisma.product.findFirst({
        where: { productId: numericId, isActive: true },
    });
    if (!existing) {
        throw new AppError(404, "Product not found", "Not Found");
    }
    if (actor && actor.role === ROLES.SELLER) {
        const shop = await prisma.shop.findUnique({ where: { ownerId: actor.id } });
        if (!shop || existing.shopId !== shop.id) {
            throw new AppError(403, "You can only edit products in your own shop", "Forbidden");
        }
    }
    const data = {};
    if (payload.name !== undefined)
        data.name = sanitizeText(payload.name);
    if (payload.image !== undefined)
        data.image = payload.image;
    if (payload.images !== undefined)
        data.images = payload.images;
    if (payload.category !== undefined)
        data.category = payload.category;
    if (payload.new_price !== undefined)
        data.new_price = payload.new_price;
    if (payload.old_price !== undefined)
        data.old_price = payload.old_price;
    if (payload.description !== undefined)
        data.description = sanitizeText(payload.description);
    if (Array.isArray(payload.variants) && payload.variants.length > 0) {
        const normalizedVariants = payload.variants.map((v, idx) => ({
            sku: v.sku ||
                `FX-${numericId}-${(v.color || "DEF").toUpperCase().slice(0, 3)}-${v.size || "M"}-${idx + 1}`,
            color: v.color || "Default",
            size: v.size || "M",
            stock: Number(v.stock) || 0,
            price: v.price ?? null,
        }));
        data.variants = normalizedVariants;
        data.sizes = Array.from(new Set(normalizedVariants.map((v) => v.size)));
        data.stock = normalizedVariants.reduce((sum, v) => sum + v.stock, 0);
    }
    else if (payload.stock !== undefined) {
        data.stock = payload.stock;
    }
    const updated = await prisma.product.update({
        where: { id: existing.id },
        data,
    });
    await delCache(CACHE_KEYS.NEW_COLLECTION, CACHE_KEYS.POPULAR_WOMEN);
    await logAudit({
        actor,
        action: "UPDATE_PRODUCT",
        targetType: "Product",
        targetId: String(numericId),
        metadata: Object.keys(data),
    });
    return toApiProduct(updated);
}
async function bulkImportProducts(items, actor) {
    const created = [];
    for (const item of items) {
        const prod = await createProduct(item, actor);
        created.push(prod);
    }
    await logAudit({
        actor,
        action: "BULK_IMPORT_PRODUCTS",
        targetType: "Product",
        targetId: `count:${created.length}`,
    });
    return created;
}
async function deleteProduct(productId, actor) {
    const numericId = Number(productId);
    if (Number.isNaN(numericId)) {
        throw new AppError(400, "Invalid product ID", "Bad Request");
    }
    const existing = await prisma.product.findFirst({
        where: { productId: numericId, isActive: true },
    });
    if (!existing) {
        throw new AppError(404, "Product not found", "Not Found");
    }
    if (actor && actor.role === ROLES.SELLER) {
        const shop = await prisma.shop.findUnique({ where: { ownerId: actor.id } });
        if (!shop || existing.shopId !== shop.id) {
            throw new AppError(403, "You can only delete products in your own shop", "Forbidden");
        }
    }
    const deleted = await prisma.product.update({
        where: { id: existing.id },
        data: { isActive: false, deletedAt: new Date() },
    });
    await delCache(CACHE_KEYS.NEW_COLLECTION, CACHE_KEYS.POPULAR_WOMEN);
    return toApiProduct(deleted);
}
module.exports = {
    listProducts,
    getSuggestions,
    getNewCollection,
    getPopularInWomen,
    searchProducts,
    getProductById,
    createProduct,
    updateProduct,
    bulkImportProducts,
    deleteProduct,
    buildDefaultVariants,
};
//# sourceMappingURL=products.service.js.map