"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const bcrypt = require("bcryptjs");
const { validateEnv } = require("../config/env");
const { prisma, connectDatabase, disconnectDatabase } = require("../config/database");
const { ROLES } = require("../common/constants/enums");
async function seedAdmin() {
    validateEnv();
    await connectDatabase();
    const email = (process.env.ADMIN_EMAIL || "admin@faxhion.com").toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "Admin@123";
    const username = process.env.ADMIN_USERNAME || "Faxhion Admin";
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
        await prisma.user.update({
            where: { id: existing.id },
            data: { role: ROLES.ADMIN, isActive: true },
        });
        console.log(`[Seed] Promoted existing user ${email} to ADMIN`);
    }
    else {
        const hashedPassword = await bcrypt.hash(password, 10);
        await prisma.user.create({
            data: {
                username,
                email,
                password: hashedPassword,
                role: ROLES.ADMIN,
                isActive: true,
                tokenVersion: 0,
                cartData: {},
            },
        });
        console.log(`[Seed] Created ADMIN account: ${email} / ${password}`);
    }
    await disconnectDatabase();
}
seedAdmin().catch((err) => {
    console.error("[Seed] Failed:", err);
    process.exit(1);
});
//# sourceMappingURL=seed-admin.js.map