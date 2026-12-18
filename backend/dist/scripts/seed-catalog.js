"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { validateEnv } = require("../config/env");
const { prisma, connectDatabase, disconnectDatabase } = require("../config/database");
const { DISCOUNT_TYPE } = require("../common/constants/enums");
const DEFAULT_CATEGORIES = [
    { slug: "men", name: "Men", description: "Men's fashion collection", sortOrder: 1 },
    { slug: "women", name: "Women", description: "Women's fashion collection", sortOrder: 2 },
    { slug: "kid", name: "Kids", description: "Kids' fashion collection", sortOrder: 3 },
];
const DEFAULT_COUPONS = [
    {
        code: "WELCOME10",
        description: "10% off your order (up to $50)",
        discountType: DISCOUNT_TYPE.PERCENT,
        discountValue: 10,
        minOrderAmount: 0,
        maxDiscountAmount: 50,
        usageLimit: 1000,
        isActive: true,
    },
    {
        code: "SAVE20",
        description: "$20 off orders of $100 or more",
        discountType: DISCOUNT_TYPE.FIXED,
        discountValue: 20,
        minOrderAmount: 100,
        maxDiscountAmount: null,
        usageLimit: 500,
        isActive: true,
    },
];
async function seedCatalog() {
    validateEnv();
    await connectDatabase();
    for (const cat of DEFAULT_CATEGORIES) {
        await prisma.category.upsert({
            where: { slug: cat.slug },
            update: {},
            create: cat,
        });
    }
    console.log(`[Seed] Ensured ${DEFAULT_CATEGORIES.length} default categories`);
    for (const coupon of DEFAULT_COUPONS) {
        await prisma.coupon.upsert({
            where: { code: coupon.code },
            update: {},
            create: coupon,
        });
    }
    console.log(`[Seed] Ensured ${DEFAULT_COUPONS.length} default coupons (WELCOME10, SAVE20)`);
    // Backfill SKU variants (Color x Size) for existing products that don't have variants yet
    const products = await prisma.product.findMany({});
    let backfilled = 0;
    for (const p of products) {
        if (!Array.isArray(p.variants) || p.variants.length === 0) {
            const sizes = Array.isArray(p.sizes) && p.sizes.length ? p.sizes : ["S", "M", "L", "XL", "XXL"];
            const colors = ["Black", "White"];
            const variants = [];
            for (const color of colors) {
                for (const size of sizes) {
                    variants.push({
                        sku: `FX-${p.productId}-${color.toUpperCase().slice(0, 3)}-${size}`,
                        color,
                        size,
                        stock: 10,
                        price: null,
                    });
                }
            }
            const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
            await prisma.product.update({
                where: { id: p.id },
                data: { variants, stock: totalStock },
            });
            backfilled += 1;
        }
    }
    console.log(`[Seed] Backfilled SKU variants for ${backfilled}/${products.length} products`);
    // Ensure FREESHIP coupon for multi-layer stacking
    await prisma.coupon.upsert({
        where: { code: "FREESHIP" },
        update: {},
        create: {
            code: "FREESHIP",
            description: "Free standard/express shipping voucher",
            scope: "FREESHIP",
            discountType: "PERCENT",
            discountValue: 100,
            minOrderAmount: 0,
            usageLimit: 1000,
            isActive: true,
        },
    });
    // Ensure flagship official shop
    const adminUser = await prisma.user.findFirst({ where: { role: "ADMIN" } });
    let flagshipShop = null;
    if (adminUser) {
        flagshipShop = await prisma.shop.upsert({
            where: { ownerId: adminUser.id },
            update: {},
            create: {
                ownerId: adminUser.id,
                ownerName: adminUser.username,
                name: "Faxhion Official",
                slug: "faxhion-official",
                description: "Official Faxhion flagship store — authentic fashion & fast delivery.",
                commissionRate: 0.05,
                status: "ACTIVE",
            },
        });
        await prisma.product.updateMany({
            where: { shopId: null },
            data: { shopId: flagshipShop.id, shopName: flagshipShop.name },
        });
        console.log(`[Seed] Ensured flagship shop: ${flagshipShop.name} (/shop/${flagshipShop.slug})`);
    }
    // Ensure at least one active 24h Flash Sale for demo
    const activeSales = await prisma.flashSale.count({
        where: { isActive: true, endsAt: { gt: new Date() } },
    });
    if (activeSales === 0 && products.length >= 4) {
        const sample = products.slice(0, 4);
        await prisma.flashSale.create({
            data: {
                title: "Super Flash Sale — Up to 40% Off",
                startsAt: new Date(Date.now() - 5 * 60 * 1000),
                endsAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                isActive: true,
                items: sample.map((p) => ({
                    productId: p.productId,
                    salePrice: Math.max(5, Math.round(p.new_price * 0.75)),
                    stockLimit: 30,
                    soldCount: 4,
                    maxPerUser: 2,
                })),
            },
        });
        console.log("[Seed] Created active 24h Flash Sale with 4 products");
    }
    await disconnectDatabase();
}
seedCatalog().catch((err) => {
    console.error("[Seed] Failed:", err);
    process.exit(1);
});
//# sourceMappingURL=seed-catalog.js.map