"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { prisma } = require("../../config/database");
const { emitToChatRoom } = require("../../common/realtime/socket");
const { notifyUser } = require("../notifications/notifications.service");
async function listUserRooms(user) {
    const shop = await prisma.shop.findUnique({ where: { ownerId: user.id } });
    const messages = await prisma.chatMessage.findMany({
        where: shop
            ? {
                OR: [{ senderId: user.id }, { shopId: shop.id }],
            }
            : {
                OR: [{ senderId: user.id }, { roomId: { contains: user.id } }],
            },
        orderBy: { createdAt: "desc" },
        take: 200,
    });
    const roomMap = new Map();
    for (const msg of messages) {
        if (!roomMap.has(msg.roomId)) {
            roomMap.set(msg.roomId, {
                roomId: msg.roomId,
                shopId: msg.shopId,
                lastMessage: msg.content,
                lastSender: msg.senderName,
                updatedAt: msg.createdAt,
            });
        }
    }
    return Array.from(roomMap.values());
}
async function listRoomMessages(roomId) {
    const messages = await prisma.chatMessage.findMany({
        where: { roomId },
        orderBy: { createdAt: "asc" },
        take: 100,
    });
    return messages.map((m) => ({ ...m, _id: m.id }));
}
async function sendMessage(user, roomId, { content, shopId, productId }) {
    const created = await prisma.chatMessage.create({
        data: {
            roomId,
            shopId: shopId || null,
            senderId: user.id,
            senderName: user.username,
            senderRole: user.role,
            content,
            productId: productId || null,
        },
    });
    const payload = { ...created, _id: created.id };
    emitToChatRoom(roomId, "chat:message", payload);
    // Notify shop owner if customer sent message to shop
    if (shopId) {
        const shop = await prisma.shop.findUnique({ where: { id: shopId } });
        if (shop && shop.ownerId !== user.id) {
            await notifyUser(shop.ownerId, {
                title: `New message from ${user.username}`,
                message: content.slice(0, 80),
                type: "CHAT",
                link: `/chat?room=${encodeURIComponent(roomId)}`,
            });
        }
    }
    return payload;
}
module.exports = {
    listUserRooms,
    listRoomMessages,
    sendMessage,
};
//# sourceMappingURL=chat.service.js.map