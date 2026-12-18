"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { prisma } = require("../../config/database");
const { AppError } = require("../../common/errors/app-error");
function slugify(text) {
    return String(text || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}
function toApiCategory(cat) {
    return { ...cat, _id: cat.id };
}
async function listActiveCategories() {
    const categories = await prisma.category.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return categories.map(toApiCategory);
}
async function listAllCategories() {
    const categories = await prisma.category.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return categories.map(toApiCategory);
}
async function createCategory(payload) {
    const slug = payload.slug || slugify(payload.name);
    if (!slug) {
        throw new AppError(400, "Invalid category slug", "Bad Request");
    }
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) {
        throw new AppError(409, `Category with slug "${slug}" already exists`, "Conflict");
    }
    const created = await prisma.category.create({
        data: {
            name: payload.name,
            slug,
            description: payload.description || "",
            bannerUrl: payload.bannerUrl || "",
            sortOrder: payload.sortOrder ?? 0,
            isActive: payload.isActive !== false,
        },
    });
    return toApiCategory(created);
}
async function updateCategory(id, payload) {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
        throw new AppError(404, "Category not found", "Not Found");
    }
    if (payload.slug && payload.slug !== existing.slug) {
        const dup = await prisma.category.findUnique({ where: { slug: payload.slug } });
        if (dup) {
            throw new AppError(409, `Category slug "${payload.slug}" already exists`, "Conflict");
        }
    }
    const updated = await prisma.category.update({
        where: { id },
        data: payload,
    });
    return toApiCategory(updated);
}
async function deleteCategory(id) {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
        throw new AppError(404, "Category not found", "Not Found");
    }
    const activeProducts = await prisma.product.count({
        where: { category: existing.slug, isActive: true },
    });
    if (activeProducts > 0) {
        // Soft-deactivate if products still reference this category
        const updated = await prisma.category.update({
            where: { id },
            data: { isActive: false },
        });
        return { category: toApiCategory(updated), softDeactivated: true };
    }
    const deleted = await prisma.category.delete({ where: { id } });
    return { category: toApiCategory(deleted), softDeactivated: false };
}
module.exports = {
    listActiveCategories,
    listAllCategories,
    createCategory,
    updateCategory,
    deleteCategory,
};
//# sourceMappingURL=categories.service.js.map