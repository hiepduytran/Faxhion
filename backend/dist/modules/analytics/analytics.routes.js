"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const analyticsController = require("./analytics.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { authorizeRoles } = require("../../common/middlewares/roles.middleware");
const { ROLES } = require("../../common/constants/enums");
const router = express.Router();
router.use(authenticate, authorizeRoles(ROLES.ADMIN));
router.get("/admin/overview", analyticsController.getOverview);
router.get("/admin/export-orders.csv", analyticsController.exportCsv);
router.get("/admin/export-report.xlsx", analyticsController.exportExcel);
module.exports = router;
//# sourceMappingURL=analytics.routes.js.map