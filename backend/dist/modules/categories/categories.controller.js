"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const categoriesService = require("./categories.service");
const { asyncHandler } = require("../../common/utils/async-handler");
const listPublic = asyncHandler(async (_req, res) => {
    const categories = await categoriesService.listActiveCategories();
    res.json({ success: true, categories });
});
const listAdmin = asyncHandler(async (_req, res) => {
    const categories = await categoriesService.listAllCategories();
    res.json({ success: true, categories });
});
const create = asyncHandler(async (req, res) => {
    const category = await categoriesService.createCategory(req.body);
    res.status(201).json({
        success: true,
        message: "Category created successfully",
        category,
    });
});
const update = asyncHandler(async (req, res) => {
    const category = await categoriesService.updateCategory(req.params.id, req.body);
    res.json({
        success: true,
        message: "Category updated successfully",
        category,
    });
});
const remove = asyncHandler(async (req, res) => {
    const { category, softDeactivated } = await categoriesService.deleteCategory(req.params.id);
    res.json({
        success: true,
        message: softDeactivated
            ? "Category deactivated because active products still reference it"
            : "Category deleted successfully",
        category,
    });
});
module.exports = {
    listPublic,
    listAdmin,
    create,
    update,
    remove,
};
//# sourceMappingURL=categories.controller.js.map