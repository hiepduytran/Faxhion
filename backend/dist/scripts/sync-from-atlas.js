"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { MongoClient } = require("mongodb");
const { env } = require("../config/env");
function normalizeDoc(collectionName, doc) {
    const copy = { ...doc };
    const now = new Date();
    if (collectionName === "users") {
        copy.email = String(copy.email || "").toLowerCase();
        copy.phoneNumber = copy.phoneNumber != null ? String(copy.phoneNumber) : "";
        copy.address = copy.address != null ? String(copy.address) : "";
        copy.role = copy.role || "CUSTOMER";
        copy.isActive = copy.isActive !== false;
        copy.tokenVersion = Number(copy.tokenVersion || 0);
        copy.cartData = copy.cartData && typeof copy.cartData === "object" ? copy.cartData : {};
        copy.createdAt = copy.createdAt ? new Date(copy.createdAt) : copy.date ? new Date(copy.date) : now;
        copy.updatedAt = copy.updatedAt ? new Date(copy.updatedAt) : now;
    }
    if (collectionName === "products") {
        copy.images = Array.isArray(copy.images) && copy.images.length ? copy.images : copy.image ? [copy.image] : [];
        copy.sizes = Array.isArray(copy.sizes) && copy.sizes.length ? copy.sizes : ["S", "M", "L", "XL", "XXL"];
        copy.stock = copy.stock != null ? Number(copy.stock) : 100;
        copy.description = copy.description != null ? String(copy.description) : "";
        copy.averageRating = Number(copy.averageRating || 0);
        copy.reviewCount = Number(copy.reviewCount || 0);
        copy.isActive = copy.isActive !== false;
        copy.deletedAt = copy.deletedAt ? new Date(copy.deletedAt) : null;
        copy.createdAt = copy.createdAt ? new Date(copy.createdAt) : copy.date ? new Date(copy.date) : now;
        copy.updatedAt = copy.updatedAt ? new Date(copy.updatedAt) : now;
    }
    if (collectionName === "orders") {
        copy.phoneNumber = copy.phoneNumber != null ? String(copy.phoneNumber) : "";
        copy.address = copy.address != null ? String(copy.address) : "";
        copy.subtotal = Number(copy.subtotal ?? copy.total ?? 0);
        copy.shippingFee = Number(copy.shippingFee ?? 0);
        copy.discountAmount = Number(copy.discountAmount ?? 0);
        copy.total = Number(copy.total ?? 0);
        copy.paymentMethod = copy.paymentMethod || "PAYPAL";
        copy.paymentStatus = copy.paymentStatus || (copy.status === "completed" ? "paid" : "unpaid");
        copy.status = copy.status || "pending";
        copy.products = Array.isArray(copy.products)
            ? copy.products.map((p) => ({
                productId: Number(p.productId),
                productObjectId: p.productObjectId || null,
                name: String(p.name || ""),
                image: String(p.image || ""),
                size: String(p.size || "M"),
                quantity: Number(p.quantity || 1),
                price: Number(p.price || 0),
            }))
            : [];
        copy.createdAt = copy.createdAt ? new Date(copy.createdAt) : copy.date ? new Date(copy.date) : now;
        copy.updatedAt = copy.updatedAt ? new Date(copy.updatedAt) : now;
    }
    if (collectionName === "reviews") {
        copy.productId = Number(copy.productId);
        copy.rating = Number(copy.rating);
        copy.comment = String(copy.comment || "");
        copy.approved = Boolean(copy.approved);
        copy.createdAt = copy.createdAt ? new Date(copy.createdAt) : copy.date ? new Date(copy.date) : now;
        copy.updatedAt = copy.updatedAt ? new Date(copy.updatedAt) : now;
    }
    return copy;
}
async function syncFromAtlas() {
    if (!env.atlasSourceUri) {
        throw new Error("ATLAS_SOURCE_URI is not set in backend/.env");
    }
    if (!env.databaseUrl) {
        throw new Error("DATABASE_URL is not set in backend/.env");
    }
    const sourceClient = new MongoClient(env.atlasSourceUri);
    const targetClient = new MongoClient(env.databaseUrl);
    try {
        await sourceClient.connect();
        await targetClient.connect();
        console.log("[Sync] Connected to Atlas (source) and Local Docker MongoDB (target)");
        const sourceDb = sourceClient.db("faxhion");
        const targetDb = targetClient.db("faxhion");
        const collections = ["users", "products", "orders", "reviews", "counters"];
        for (const name of collections) {
            const docs = await sourceDb.collection(name).find({}).toArray();
            if (docs.length === 0) {
                console.log(`[Sync] ${name}: 0 documents (skipped)`);
                continue;
            }
            const normalized = docs.map((doc) => normalizeDoc(name, doc));
            const targetCol = targetDb.collection(name);
            await targetCol.deleteMany({});
            await targetCol.insertMany(normalized);
            console.log(`[Sync] ${name}: copied ${normalized.length} documents`);
        }
        console.log("[Sync] Atlas -> Local Docker MongoDB sync completed!");
    }
    finally {
        await sourceClient.close();
        await targetClient.close();
    }
}
syncFromAtlas().catch((err) => {
    console.error("[Sync] Failed:", err.message);
    process.exit(1);
});
//# sourceMappingURL=sync-from-atlas.js.map