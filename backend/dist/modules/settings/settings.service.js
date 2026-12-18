"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { prisma } = require("../../config/database");
const { sanitizeText } = require("../../common/utils/sanitize");
const { logAudit } = require("../audit-logs/audit-logs.service");
const SETTINGS_ID = "default";
async function getSettings() {
    const existing = await prisma.siteSetting.findUnique({ where: { id: SETTINGS_ID } });
    if (existing)
        return existing;
    return prisma.siteSetting.create({
        data: { id: SETTINGS_ID },
    });
}
async function updateSettings(payload, actor, ip = "") {
    const clean = { ...payload };
    if (clean.siteName !== undefined)
        clean.siteName = sanitizeText(clean.siteName);
    if (clean.heroTitle !== undefined)
        clean.heroTitle = sanitizeText(clean.heroTitle);
    if (clean.termsContent !== undefined)
        clean.termsContent = sanitizeText(clean.termsContent);
    if (clean.returnPolicyContent !== undefined) {
        clean.returnPolicyContent = sanitizeText(clean.returnPolicyContent);
    }
    const updated = await prisma.siteSetting.upsert({
        where: { id: SETTINGS_ID },
        update: clean,
        create: { id: SETTINGS_ID, ...clean },
    });
    await logAudit({
        actor,
        action: "UPDATE_SITE_SETTINGS",
        targetType: "SiteSetting",
        targetId: SETTINGS_ID,
        ip,
        metadata: Object.keys(clean),
    });
    return updated;
}
module.exports = { getSettings, updateSettings };
//# sourceMappingURL=settings.service.js.map