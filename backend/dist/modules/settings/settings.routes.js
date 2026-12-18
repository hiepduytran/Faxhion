"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const { z } = require("zod");
const settingsService = require("./settings.service");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { authorizeRoles } = require("../../common/middlewares/roles.middleware");
const { validate } = require("../../common/middlewares/validate.middleware");
const { ROLES } = require("../../common/constants/enums");
const { asyncHandler } = require("../../common/utils/async-handler");
const updateSettingsSchema = z.object({
    siteName: z.string().trim().min(1).max(80).optional(),
    logoUrl: z.string().trim().optional(),
    heroTitle: z.string().trim().max(160).optional(),
    bankId: z.string().trim().min(2).max(20).optional(),
    bankAccount: z.string().trim().min(4).max(40).optional(),
    bankAccountName: z.string().trim().min(2).max(80).optional(),
    defaultShippingFee: z.coerce.number().min(0).optional(),
    freeShippingThreshold: z.coerce.number().min(0).optional(),
    defaultCommissionRate: z.coerce.number().min(0).max(0.5).optional(),
    defaultCurrency: z.enum(["USD", "VND"]).optional(),
    exchangeRateVnd: z.coerce.number().positive().optional(),
    termsContent: z.string().optional(),
    returnPolicyContent: z.string().optional(),
});
const router = express.Router();
router.get("/", asyncHandler(async (_req, res) => {
    const settings = await settingsService.getSettings();
    res.json({ success: true, settings });
}));
router.patch("/admin", authenticate, authorizeRoles(ROLES.ADMIN), validate(updateSettingsSchema), asyncHandler(async (req, res) => {
    const settings = await settingsService.updateSettings(req.body, req.user, req.ip);
    res.json({
        success: true,
        message: "Site settings updated successfully",
        settings,
    });
}));
module.exports = router;
//# sourceMappingURL=settings.routes.js.map