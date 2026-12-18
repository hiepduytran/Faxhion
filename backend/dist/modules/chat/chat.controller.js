"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const chatService = require("./chat.service");
const { asyncHandler } = require("../../common/utils/async-handler");
const listRooms = asyncHandler(async (req, res) => {
    const rooms = await chatService.listUserRooms(req.user);
    res.json({ success: true, rooms });
});
const listMessages = asyncHandler(async (req, res) => {
    const messages = await chatService.listRoomMessages(req.params.roomId);
    res.json({ success: true, messages });
});
const sendMessage = asyncHandler(async (req, res) => {
    const message = await chatService.sendMessage(req.user, req.params.roomId, req.body);
    res.status(201).json({ success: true, message });
});
module.exports = {
    listRooms,
    listMessages,
    sendMessage,
};
//# sourceMappingURL=chat.controller.js.map