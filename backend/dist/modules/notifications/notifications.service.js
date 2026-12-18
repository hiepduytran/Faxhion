"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { prisma } = require("../../config/database");
const { emitToUser } = require("../../common/realtime/socket");
async function notifyUser(userId, { title, message, type = "ORDER", link = "" }) {
    if (!userId)
        return null;
    try {
        const notification = await prisma.notification.create({
            data: {
                userId,
                title,
                message,
                type,
                link,
                isRead: false,
            },
        });
        const payload = { ...notification, _id: notification.id };
        emitToUser(userId, "notification:new", payload);
        return payload;
    }
    catch (err) {
        console.warn("[Notifications] Failed to notify user:", err.message);
        return null;
    }
}
async function listMyNotifications(userId) {
    const [items, unreadCount] = await Promise.all([
        prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
            take: 30,
        }),
        prisma.notification.count({
            where: { userId, isRead: false },
        }),
    ]);
    return {
        notifications: items.map((n) => ({ ...n, _id: n.id })),
        unreadCount,
    };
}
async function markAsRead(userId, id) {
    await prisma.notification.updateMany({
        where: { id, userId },
        data: { isRead: true },
    });
}
async function markAllAsRead(userId) {
    await prisma.notification.updateMany({
        where: { userId, isRead: false },
        data: { isRead: true },
    });
}
module.exports = {
    notifyUser,
    listMyNotifications,
    markAsRead,
    markAllAsRead,
};
//# sourceMappingURL=notifications.service.js.map