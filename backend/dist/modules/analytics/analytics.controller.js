"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const analyticsService = require("./analytics.service");
const { asyncHandler } = require("../../common/utils/async-handler");
const getOverview = asyncHandler(async (_req, res) => {
    const overview = await analyticsService.getAdminOverview();
    res.json({ success: true, ...overview });
});
const exportCsv = asyncHandler(async (_req, res) => {
    const csv = await analyticsService.exportOrdersCsv();
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="faxhion-orders.csv"');
    res.send(csv);
});
const exportExcel = asyncHandler(async (_req, res) => {
    const buffer = await analyticsService.exportWorkbookBuffer();
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", 'attachment; filename="faxhion-report.xlsx"');
    res.send(Buffer.from(buffer));
});
module.exports = {
    getOverview,
    exportCsv,
    exportExcel,
};
//# sourceMappingURL=analytics.controller.js.map