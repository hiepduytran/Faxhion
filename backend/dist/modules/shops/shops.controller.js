"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const shopsService = require("./shops.service");
const { asyncHandler } = require("../../common/utils/async-handler");
const listPublic = asyncHandler(async (_req, res) => {
    const shops = await shopsService.listActiveShops();
    res.json({ success: true, shops });
});
const getStorefront = asyncHandler(async (req, res) => {
    const data = await shopsService.getShopStorefront(req.params.slug);
    res.json({ success: true, ...data });
});
const registerShop = asyncHandler(async (req, res) => {
    const shop = await shopsService.registerShop(req.user, req.body);
    res.status(201).json({
        success: true,
        message: "Shop registration submitted",
        shop,
    });
});
const getMyDashboard = asyncHandler(async (req, res) => {
    const data = await shopsService.getMyShopDashboard(req.user.id);
    res.json({ success: true, ...data });
});
const requestPayout = asyncHandler(async (req, res) => {
    const payout = await shopsService.requestPayout(req.user.id, req.body);
    res.status(201).json({
        success: true,
        message: "Payout request submitted",
        payout,
    });
});
const listAdmin = asyncHandler(async (_req, res) => {
    const data = await shopsService.listAllShopsAdmin();
    res.json({ success: true, ...data });
});
const updateStatusAdmin = asyncHandler(async (req, res) => {
    const shop = await shopsService.updateShopStatusAdmin(req.params.id, req.body);
    res.json({
        success: true,
        message: "Shop status updated",
        shop,
    });
});
const processPayoutAdmin = asyncHandler(async (req, res) => {
    const payout = await shopsService.processPayoutAdmin(req.params.payoutId, req.body);
    res.json({
        success: true,
        message: "Payout request processed",
        payout,
    });
});
module.exports = {
    listPublic,
    getStorefront,
    registerShop,
    getMyDashboard,
    requestPayout,
    listAdmin,
    updateStatusAdmin,
    processPayoutAdmin,
};
//# sourceMappingURL=shops.controller.js.map