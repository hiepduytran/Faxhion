"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { PrismaClient } = require("@prisma/client");
const { env } = require("./env");
const prisma = new PrismaClient({
    log: env.isProduction ? ["error"] : ["warn", "error"],
});
async function connectDatabase() {
    await prisma.$connect();
    console.log("[Database] Connected to MongoDB via Prisma");
}
async function disconnectDatabase() {
    await prisma.$disconnect();
    console.log("[Database] Disconnected Prisma client");
}
module.exports = { prisma, connectDatabase, disconnectDatabase };
//# sourceMappingURL=database.js.map