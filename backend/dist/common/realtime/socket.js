"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const { env } = require("../../config/env");
let io = null;
function initSocket(httpServer) {
    io = new Server(httpServer, {
        cors: {
            origin: env.corsOrigins,
            credentials: true,
        },
    });
    io.use((socket, next) => {
        const token = socket.handshake.auth?.token ||
            socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, "");
        if (!token) {
            return next();
        }
        try {
            const payload = jwt.verify(token, env.jwt.accessSecret);
            socket.user = {
                id: payload.sub,
                username: payload.username,
                role: payload.role,
            };
        }
        catch {
            // Allow anonymous socket connection for public rooms if needed
        }
        return next();
    });
    io.on("connection", (socket) => {
        if (socket.user?.id) {
            socket.join(`user:${socket.user.id}`);
        }
        socket.on("chat:join", (roomId) => {
            if (roomId) {
                socket.join(`chat:${roomId}`);
            }
        });
        socket.on("chat:leave", (roomId) => {
            if (roomId) {
                socket.leave(`chat:${roomId}`);
            }
        });
    });
    console.log("[Socket.io] Realtime gateway initialized");
    return io;
}
function getIo() {
    return io;
}
function emitToUser(userId, event, payload) {
    if (!io || !userId)
        return;
    io.to(`user:${userId}`).emit(event, payload);
}
function emitToChatRoom(roomId, event, payload) {
    if (!io || !roomId)
        return;
    io.to(`chat:${roomId}`).emit(event, payload);
}
module.exports = {
    initSocket,
    getIo,
    emitToUser,
    emitToChatRoom,
};
//# sourceMappingURL=socket.js.map