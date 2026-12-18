"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const chatController = require("./chat.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { validate } = require("../../common/middlewares/validate.middleware");
const { sendMessageSchema } = require("./chat.validation");
const router = express.Router();
router.use(authenticate);
router.get("/rooms", chatController.listRooms);
router.get("/rooms/:roomId/messages", chatController.listMessages);
router.post("/rooms/:roomId/messages", validate(sendMessageSchema), chatController.sendMessage);
module.exports = router;
//# sourceMappingURL=chat.routes.js.map