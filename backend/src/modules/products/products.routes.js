const express = require("express");
const productsController = require("./products.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { authorizeRoles } = require("../../common/middlewares/roles.middleware");
const { validate } = require("../../common/middlewares/validate.middleware");
const { ROLES } = require("../../common/constants/enums");
const {
  createProductSchema,
  listProductsQuerySchema,
  searchProductsQuerySchema,
} = require("./products.validation");

const router = express.Router();

/**
 * @swagger
 * /products:
 *   get:
 *     summary: List products with filter, sort, search, and pagination
 *     tags: [Products]
 */
router.get(
  "/",
  validate(listProductsQuerySchema, "query"),
  productsController.listProducts
);
router.get(
  "/suggestions",
  validate(searchProductsQuerySchema, "query"),
  productsController.getSuggestions
);
router.get("/new-collection", productsController.getNewCollection);
router.get("/popular-in-women", productsController.getPopularInWomen);
router.get(
  "/search",
  validate(searchProductsQuerySchema, "query"),
  productsController.searchProducts
);
router.get("/:id", productsController.getProductById);

router.post(
  "/",
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.SELLER),
  validate(createProductSchema),
  productsController.createProduct
);

router.delete(
  "/:id",
  authenticate,
  authorizeRoles(ROLES.ADMIN, ROLES.SELLER),
  productsController.deleteProduct
);

module.exports = router;
