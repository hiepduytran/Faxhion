"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const reviewsController = require("./reviews.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { authorizeRoles } = require("../../common/middlewares/roles.middleware");
const { validate } = require("../../common/middlewares/validate.middleware");
const { ROLES } = require("../../common/constants/enums");
const { createReviewSchema, approveReviewSchema, replyReviewSchema, } = require("./reviews.validation");
const router = express.Router();
/**
 * @swagger
 * /reviews/product/{productId}:
 *   get:
 *     summary: Get reviews for a product
 *     tags: [Reviews]
 */
router.get("/product/:productId", reviewsController.listProductReviews);
router.post("/product/:productId", authenticate, validate(createReviewSchema), reviewsController.createReview);
router.get("/admin/all", authenticate, authorizeRoles(ROLES.ADMIN), reviewsController.listAllReviews);
router.patch("/:id/approve", authenticate, authorizeRoles(ROLES.ADMIN), validate(approveReviewSchema), reviewsController.approveReview);
router.patch("/:id/reply", authenticate, authorizeRoles(ROLES.ADMIN), validate(replyReviewSchema), reviewsController.replyReview);
router.delete("/:id", authenticate, authorizeRoles(ROLES.ADMIN), reviewsController.deleteReview);
module.exports = router;
//# sourceMappingURL=reviews.routes.js.map