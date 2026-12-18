"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const ordersController = require("./orders.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { authorizeRoles } = require("../../common/middlewares/roles.middleware");
const { validate } = require("../../common/middlewares/validate.middleware");
const { idempotency } = require("../../common/middlewares/idempotency.middleware");
const { ROLES } = require("../../common/constants/enums");
const { createOrderSchema, updateOrderStatusSchema, cancelOrderSchema, requestReturnSchema, resolveReturnSchema, openDisputeSchema, resolveDisputeSchema, paymentWebhookSchema, } = require("./orders.validation");
const router = express.Router();
// Server-to-server Payment IPN/Webhook (verified via HMAC signature header)
router.post("/webhook/payment", validate(paymentWebhookSchema), ordersController.paymentWebhook);
router.use(authenticate);
router.post("/", idempotency("orders"), validate(createOrderSchema), ordersController.createOrder);
router.get("/my", ordersController.listMyOrders);
router.get("/admin/all", authorizeRoles(ROLES.ADMIN), ordersController.listAllOrders);
router.get("/:id", ordersController.getOrderById);
router.post("/:id/cancel", validate(cancelOrderSchema), ordersController.cancelMyOrder);
router.post("/:id/return", validate(requestReturnSchema), ordersController.requestReturn);
router.post("/:id/dispute", validate(openDisputeSchema), ordersController.openDispute);
router.patch("/seller/:id/status", authorizeRoles(ROLES.SELLER, ROLES.ADMIN), validate(updateOrderStatusSchema), ordersController.sellerUpdateOrderStatus);
router.patch("/:id/status", authorizeRoles(ROLES.ADMIN), validate(updateOrderStatusSchema), ordersController.updateOrderStatus);
router.patch("/:id/return", authorizeRoles(ROLES.ADMIN), validate(resolveReturnSchema), ordersController.resolveReturn);
router.patch("/:id/dispute", authorizeRoles(ROLES.ADMIN), validate(resolveDisputeSchema), ordersController.resolveDispute);
router.delete("/:id", authorizeRoles(ROLES.ADMIN), ordersController.deleteOrder);
module.exports = router;
//# sourceMappingURL=orders.routes.js.map