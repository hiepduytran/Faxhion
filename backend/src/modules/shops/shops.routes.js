const express = require("express");
const shopsController = require("./shops.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { authorizeRoles } = require("../../common/middlewares/roles.middleware");
const { validate } = require("../../common/middlewares/validate.middleware");
const { ROLES } = require("../../common/constants/enums");
const {
  registerShopSchema,
  updateShopStatusSchema,
  createPayoutSchema,
  processPayoutSchema,
} = require("./shops.validation");

const router = express.Router();

router.get("/", shopsController.listPublic);

router.post(
  "/register",
  authenticate,
  validate(registerShopSchema),
  shopsController.registerShop
);
router.get("/me/dashboard", authenticate, shopsController.getMyDashboard);
router.post(
  "/me/payouts",
  authenticate,
  validate(createPayoutSchema),
  shopsController.requestPayout
);

router.get(
  "/admin/all",
  authenticate,
  authorizeRoles(ROLES.ADMIN),
  shopsController.listAdmin
);
router.patch(
  "/admin/:id/status",
  authenticate,
  authorizeRoles(ROLES.ADMIN),
  validate(updateShopStatusSchema),
  shopsController.updateStatusAdmin
);
router.patch(
  "/admin/payouts/:payoutId",
  authenticate,
  authorizeRoles(ROLES.ADMIN),
  validate(processPayoutSchema),
  shopsController.processPayoutAdmin
);

router.get("/:slug", shopsController.getStorefront);

module.exports = router;
