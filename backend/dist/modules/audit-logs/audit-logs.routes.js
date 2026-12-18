"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const auditLogsService = require("./audit-logs.service");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { authorizeRoles } = require("../../common/middlewares/roles.middleware");
const { ROLES } = require("../../common/constants/enums");
const { asyncHandler } = require("../../common/utils/async-handler");
const router = express.Router();
router.use(authenticate, authorizeRoles(ROLES.ADMIN));
router.get("/admin", asyncHandler(async (req, res) => {
    const logs = await auditLogsService.listAuditLogs(req.query.limit);
    res.json({ success: true, logs });
}));
module.exports = router;
//# sourceMappingURL=audit-logs.routes.js.map