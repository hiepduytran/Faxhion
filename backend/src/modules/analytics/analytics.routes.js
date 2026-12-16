const express = require("express");
const analyticsController = require("./analytics.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { authorizeRoles } = require("../../common/middlewares/roles.middleware");
const { ROLES } = require("../../common/constants/enums");

const router = express.Router();

router.use(authenticate, authorizeRoles(ROLES.ADMIN));

router.get("/admin/overview", analyticsController.getOverview);
router.get("/admin/export-orders.csv", analyticsController.exportCsv);

module.exports = router;
