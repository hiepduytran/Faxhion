const express = require("express");
const ordersController = require("./orders.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { authorizeRoles } = require("../../common/middlewares/roles.middleware");
const { validate } = require("../../common/middlewares/validate.middleware");
const { ROLES } = require("../../common/constants/enums");
const {
  createOrderSchema,
  updateOrderStatusSchema,
  cancelOrderSchema,
  requestReturnSchema,
  resolveReturnSchema,
  paymentWebhookSchema,
} = require("./orders.validation");

const router = express.Router();

// Server-to-server Payment IPN/Webhook (verified via HMAC signature header)
router.post(
  "/webhook/payment",
  validate(paymentWebhookSchema),
  ordersController.paymentWebhook
);

router.use(authenticate);

router.post("/", validate(createOrderSchema), ordersController.createOrder);
router.get("/my", ordersController.listMyOrders);
router.get("/admin/all", authorizeRoles(ROLES.ADMIN), ordersController.listAllOrders);
router.get("/:id", ordersController.getOrderById);
router.post("/:id/cancel", validate(cancelOrderSchema), ordersController.cancelMyOrder);
router.post("/:id/return", validate(requestReturnSchema), ordersController.requestReturn);

router.patch(
  "/seller/:id/status",
  authorizeRoles(ROLES.SELLER, ROLES.ADMIN),
  validate(updateOrderStatusSchema),
  ordersController.sellerUpdateOrderStatus
);

router.patch(
  "/:id/status",
  authorizeRoles(ROLES.ADMIN),
  validate(updateOrderStatusSchema),
  ordersController.updateOrderStatus
);
router.patch(
  "/:id/return",
  authorizeRoles(ROLES.ADMIN),
  validate(resolveReturnSchema),
  ordersController.resolveReturn
);
router.delete(
  "/:id",
  authorizeRoles(ROLES.ADMIN),
  ordersController.deleteOrder
);

module.exports = router;
