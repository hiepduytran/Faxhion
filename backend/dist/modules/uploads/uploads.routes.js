"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const { upload } = require("../../config/upload");
const uploadsController = require("./uploads.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { authorizeRoles } = require("../../common/middlewares/roles.middleware");
const { ROLES } = require("../../common/constants/enums");
const router = express.Router();
router.post("/product", authenticate, authorizeRoles(ROLES.ADMIN, ROLES.SELLER), upload.single("product"), uploadsController.uploadProductImage);
router.post("/avatar", authenticate, upload.single("avatar"), uploadsController.uploadAvatarImage);
router.post("/review", authenticate, upload.single("image"), uploadsController.uploadReviewImage);
module.exports = router;
//# sourceMappingURL=uploads.routes.js.map