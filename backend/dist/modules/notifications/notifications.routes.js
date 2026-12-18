"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const notificationsController = require("./notifications.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const router = express.Router();
router.use(authenticate);
router.get("/me", notificationsController.listMine);
router.patch("/read-all", notificationsController.markAllRead);
router.patch("/:id/read", notificationsController.markRead);
module.exports = router;
//# sourceMappingURL=notifications.routes.js.map