"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const productsService = require("./products.service");
const { asyncHandler } = require("../../common/utils/async-handler");
const listProducts = asyncHandler(async (req, res) => {
    const { products, pagination } = await productsService.listProducts(req.query);
    res.json({ success: true, products, pagination });
});
const getSuggestions = asyncHandler(async (req, res) => {
    const suggestions = await productsService.getSuggestions(req.query.q);
    res.json({ success: true, suggestions });
});
const getNewCollection = asyncHandler(async (_req, res) => {
    const products = await productsService.getNewCollection();
    res.json({ success: true, products });
});
const getPopularInWomen = asyncHandler(async (_req, res) => {
    const products = await productsService.getPopularInWomen();
    res.json({ success: true, products });
});
const searchProducts = asyncHandler(async (req, res) => {
    const products = await productsService.searchProducts(req.query.q);
    res.json({ success: true, products });
});
const getProductById = asyncHandler(async (req, res) => {
    const product = await productsService.getProductById(req.params.id);
    res.json({ success: true, product });
});
const createProduct = asyncHandler(async (req, res) => {
    const product = await productsService.createProduct(req.body, req.user);
    res.status(201).json({
        success: true,
        message: "Product created successfully",
        product,
    });
});
const updateProduct = asyncHandler(async (req, res) => {
    const product = await productsService.updateProduct(req.params.id, req.body, req.user);
    res.json({
        success: true,
        message: "Product updated successfully",
        product,
    });
});
const bulkImport = asyncHandler(async (req, res) => {
    const products = await productsService.bulkImportProducts(req.body.items, req.user);
    res.status(201).json({
        success: true,
        message: `Imported ${products.length} products successfully`,
        products,
    });
});
const downloadImportTemplate = (_req, res) => {
    const csv = [
        "name,category,old_price,new_price,stock,image,description",
        '"Classic Cotton Tee",men,35,25,50,"http://localhost:4000/images/product_1.png","Soft 100% cotton t-shirt"',
        '"Summer Floral Dress",women,65,49,30,"http://localhost:4000/images/product_2.png","Lightweight floral midi dress"',
    ].join("\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="faxhion-products-template.csv"');
    res.send(csv);
};
const deleteProduct = asyncHandler(async (req, res) => {
    const product = await productsService.deleteProduct(req.params.id, req.user);
    res.json({
        success: true,
        message: "Product deleted successfully",
        product,
    });
});
module.exports = {
    listProducts,
    getSuggestions,
    getNewCollection,
    getPopularInWomen,
    searchProducts,
    getProductById,
    createProduct,
    updateProduct,
    bulkImport,
    downloadImportTemplate,
    deleteProduct,
};
//# sourceMappingURL=products.controller.js.map