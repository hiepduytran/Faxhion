"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const categoriesController = require("./categories.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { authorizeRoles } = require("../../common/middlewares/roles.middleware");
const { validate } = require("../../common/middlewares/validate.middleware");
const { ROLES } = require("../../common/constants/enums");
const { createCategorySchema, updateCategorySchema, } = require("./categories.validation");
const router = express.Router();
/**
 * @swagger
 * /categories:
 *   get:
 *     summary: List active categories
 *     tags: [Categories]
 */
router.get("/", categoriesController.listPublic);
router.get("/admin/all", authenticate, authorizeRoles(ROLES.ADMIN), categoriesController.listAdmin);
router.post("/", authenticate, authorizeRoles(ROLES.ADMIN), validate(createCategorySchema), categoriesController.create);
router.patch("/:id", authenticate, authorizeRoles(ROLES.ADMIN), validate(updateCategorySchema), categoriesController.update);
router.delete("/:id", authenticate, authorizeRoles(ROLES.ADMIN), categoriesController.remove);
module.exports = router;
//# sourceMappingURL=categories.routes.js.map