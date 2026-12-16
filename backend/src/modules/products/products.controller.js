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
  deleteProduct,
};
