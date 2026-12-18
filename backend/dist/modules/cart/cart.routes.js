"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const cartController = require("./cart.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { validate } = require("../../common/middlewares/validate.middleware");
const { cartItemSchema } = require("./cart.validation");
const router = express.Router();
router.use(authenticate);
/**
 * @swagger
 * /cart:
 *   get:
 *     summary: Get current user's cart
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 */
router.get("/", cartController.getCart);
router.post("/items", validate(cartItemSchema), cartController.addItem);
router.post("/merge", cartController.mergeCart);
router.delete("/items/:itemId", cartController.removeItem);
router.delete("/", cartController.clearCart);
module.exports = router;
//# sourceMappingURL=cart.routes.js.map