const express = require("express");
const usersController = require("./users.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { validate } = require("../../common/middlewares/validate.middleware");
const {
  updateProfileSchema,
  updateCheckoutInfoSchema,
  addressSchema,
} = require("./users.validation");

const router = express.Router();

router.use(authenticate);

router.get("/me", usersController.getMe);
router.patch("/me", validate(updateProfileSchema), usersController.updateMe);
router.patch(
  "/me/checkout-info",
  validate(updateCheckoutInfoSchema),
  usersController.updateCheckoutInfo
);

// Address Book
router.get("/me/addresses", usersController.listAddresses);
router.post("/me/addresses", validate(addressSchema), usersController.addAddress);
router.patch("/me/addresses/:addressId/default", usersController.setDefaultAddress);
router.delete("/me/addresses/:addressId", usersController.deleteAddress);

// Wishlist
router.get("/me/wishlist", usersController.getWishlist);
router.post("/me/wishlist/:productId", usersController.toggleWishlist);

module.exports = router;
