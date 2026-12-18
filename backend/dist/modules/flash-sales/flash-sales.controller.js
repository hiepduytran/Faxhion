"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const flashSalesService = require("./flash-sales.service");
const { asyncHandler } = require("../../common/utils/async-handler");
const listActive = asyncHandler(async (_req, res) => {
    const flashSales = await flashSalesService.getActiveFlashSales();
    res.json({ success: true, flashSales });
});
const listAdmin = asyncHandler(async (_req, res) => {
    const flashSales = await flashSalesService.listAllFlashSales();
    res.json({ success: true, flashSales });
});
const create = asyncHandler(async (req, res) => {
    const flashSale = await flashSalesService.createFlashSale(req.body);
    res.status(201).json({
        success: true,
        message: "Flash sale created successfully",
        flashSale,
    });
});
const toggle = asyncHandler(async (req, res) => {
    const flashSale = await flashSalesService.toggleFlashSale(req.params.id, req.body.isActive);
    res.json({ success: true, flashSale });
});
const remove = asyncHandler(async (req, res) => {
    await flashSalesService.deleteFlashSale(req.params.id);
    res.json({ success: true, message: "Flash sale deleted" });
});
module.exports = {
    listActive,
    listAdmin,
    create,
    toggle,
    remove,
};
//# sourceMappingURL=flash-sales.controller.js.map