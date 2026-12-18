"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const usersController = require("./users.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { authorizeRoles } = require("../../common/middlewares/roles.middleware");
const { validate } = require("../../common/middlewares/validate.middleware");
const { ROLES } = require("../../common/constants/enums");
const { updateProfileSchema, updateCheckoutInfoSchema, addressSchema, adminUpdateUserSchema, } = require("./users.validation");
const router = express.Router();
router.use(authenticate);
router.get("/me", usersController.getMe);
router.patch("/me", validate(updateProfileSchema), usersController.updateMe);
router.delete("/me", usersController.deleteMyAccount);
// Admin User Management
router.get("/admin/all", authorizeRoles(ROLES.ADMIN), usersController.listUsersAdmin);
router.patch("/admin/:id", authorizeRoles(ROLES.ADMIN), validate(adminUpdateUserSchema), usersController.adminUpdateUser);
router.patch("/me/checkout-info", validate(updateCheckoutInfoSchema), usersController.updateCheckoutInfo);
// Address Book
router.get("/me/addresses", usersController.listAddresses);
router.post("/me/addresses", validate(addressSchema), usersController.addAddress);
router.patch("/me/addresses/:addressId/default", usersController.setDefaultAddress);
router.delete("/me/addresses/:addressId", usersController.deleteAddress);
// Wishlist
router.get("/me/wishlist", usersController.getWishlist);
router.post("/me/wishlist/:productId", usersController.toggleWishlist);
module.exports = router;
//# sourceMappingURL=users.routes.js.map