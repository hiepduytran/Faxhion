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

module.exports = {
  getOverview,
  exportCsv,
};
