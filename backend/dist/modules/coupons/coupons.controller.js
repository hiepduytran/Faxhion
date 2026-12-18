"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const couponsService = require("./coupons.service");
const { asyncHandler } = require("../../common/utils/async-handler");
const validateCode = asyncHandler(async (req, res) => {
    const result = await couponsService.validateCouponForSubtotal(req.body.code, req.body.subtotal);
    res.json({
        success: true,
        ...result,
    });
});
const listAdmin = asyncHandler(async (_req, res) => {
    const coupons = await couponsService.listAllCoupons();
    res.json({ success: true, coupons });
});
const create = asyncHandler(async (req, res) => {
    const coupon = await couponsService.createCoupon(req.body);
    res.status(201).json({
        success: true,
        message: "Coupon created successfully",
        coupon,
    });
});
const update = asyncHandler(async (req, res) => {
    const coupon = await couponsService.updateCoupon(req.params.id, req.body);
    res.json({
        success: true,
        message: "Coupon updated successfully",
        coupon,
    });
});
const listSeller = asyncHandler(async (req, res) => {
    const coupons = await couponsService.listSellerCoupons(req.user.id);
    res.json({ success: true, coupons });
});
const createSeller = asyncHandler(async (req, res) => {
    const coupon = await couponsService.createSellerCoupon(req.user.id, req.body);
    res.status(201).json({
        success: true,
        message: "Shop voucher created successfully",
        coupon,
    });
});
const remove = asyncHandler(async (req, res) => {
    await couponsService.deleteCoupon(req.params.id);
    res.json({
        success: true,
        message: "Coupon deleted successfully",
    });
});
module.exports = {
    validateCode,
    listAdmin,
    listSeller,
    create,
    createSeller,
    update,
    remove,
};
//# sourceMappingURL=coupons.controller.js.map