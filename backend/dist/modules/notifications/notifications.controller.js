"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const notificationsService = require("./notifications.service");
const { asyncHandler } = require("../../common/utils/async-handler");
const listMine = asyncHandler(async (req, res) => {
    const data = await notificationsService.listMyNotifications(req.user.id);
    res.json({ success: true, ...data });
});
const markRead = asyncHandler(async (req, res) => {
    await notificationsService.markAsRead(req.user.id, req.params.id);
    res.json({ success: true });
});
const markAllRead = asyncHandler(async (req, res) => {
    await notificationsService.markAllAsRead(req.user.id);
    res.json({ success: true });
});
module.exports = {
    listMine,
    markRead,
    markAllRead,
};
//# sourceMappingURL=notifications.controller.js.map