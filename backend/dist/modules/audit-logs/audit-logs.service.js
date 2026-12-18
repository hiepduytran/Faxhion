"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { prisma } = require("../../config/database");
async function logAudit({ actor, action, targetType, targetId = "", ip = "", metadata = null, }) {
    try {
        await prisma.auditLog.create({
            data: {
                actorId: actor?.id || null,
                actorName: actor?.username || "System",
                actorRole: actor?.role || "SYSTEM",
                action,
                targetType,
                targetId: String(targetId || ""),
                ip: String(ip || ""),
                metadata: metadata || undefined,
            },
        });
    }
    catch (err) {
        console.warn("[AuditLog] Failed to write audit log:", err.message);
    }
}
async function listAuditLogs(limit = 100) {
    const logs = await prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: Math.min(200, Number(limit) || 100),
    });
    return logs.map((l) => ({ ...l, _id: l.id }));
}
module.exports = {
    logAudit,
    listAuditLogs,
};
//# sourceMappingURL=audit-logs.service.js.map