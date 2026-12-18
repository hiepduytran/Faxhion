"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const couponsController = require("./coupons.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { authorizeRoles } = require("../../common/middlewares/roles.middleware");
const { validate } = require("../../common/middlewares/validate.middleware");
const { ROLES } = require("../../common/constants/enums");
const { createCouponSchema, updateCouponSchema, validateCouponSchema, } = require("./coupons.validation");
const router = express.Router();
/**
 * @swagger
 * /coupons/validate:
 *   post:
 *     summary: Validate a promo code against cart subtotal
 *     tags: [Coupons]
 */
router.post("/validate", validate(validateCouponSchema), couponsController.validateCode);
router.get("/seller/mine", authenticate, authorizeRoles(ROLES.SELLER, ROLES.ADMIN), couponsController.listSeller);
router.post("/seller", authenticate, authorizeRoles(ROLES.SELLER, ROLES.ADMIN), validate(createCouponSchema), couponsController.createSeller);
router.get("/admin/all", authenticate, authorizeRoles(ROLES.ADMIN), couponsController.listAdmin);
router.post("/", authenticate, authorizeRoles(ROLES.ADMIN), validate(createCouponSchema), couponsController.create);
router.patch("/:id", authenticate, authorizeRoles(ROLES.ADMIN), validate(updateCouponSchema), couponsController.update);
router.delete("/:id", authenticate, authorizeRoles(ROLES.ADMIN), couponsController.remove);
module.exports = router;
//# sourceMappingURL=coupons.routes.js.map