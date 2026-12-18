"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const flashSalesController = require("./flash-sales.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { authorizeRoles } = require("../../common/middlewares/roles.middleware");
const { validate } = require("../../common/middlewares/validate.middleware");
const { ROLES } = require("../../common/constants/enums");
const { createFlashSaleSchema, toggleFlashSaleSchema, } = require("./flash-sales.validation");
const router = express.Router();
router.get("/active", flashSalesController.listActive);
router.get("/admin/all", authenticate, authorizeRoles(ROLES.ADMIN), flashSalesController.listAdmin);
router.post("/", authenticate, authorizeRoles(ROLES.ADMIN), validate(createFlashSaleSchema), flashSalesController.create);
router.patch("/:id", authenticate, authorizeRoles(ROLES.ADMIN), validate(toggleFlashSaleSchema), flashSalesController.toggle);
router.delete("/:id", authenticate, authorizeRoles(ROLES.ADMIN), flashSalesController.remove);
module.exports = router;
//# sourceMappingURL=flash-sales.routes.js.map