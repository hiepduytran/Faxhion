"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ordersService = require("./orders.service");
const { ROLES } = require("../../common/constants/enums");
const { asyncHandler } = require("../../common/utils/async-handler");
const createOrder = asyncHandler(async (req, res) => {
    const { order, orders } = await ordersService.createOrder(req.user, req.body);
    res.status(201).json({
        success: true,
        message: orders.length > 1
            ? `Split into ${orders.length} shop sub-orders successfully`
            : "The order has been placed successfully",
        order,
        orders,
    });
});
const listMyOrders = asyncHandler(async (req, res) => {
    const orders = await ordersService.listUserOrders(req.user.id);
    res.json({ success: true, orders });
});
const getOrderById = asyncHandler(async (req, res) => {
    const isAdmin = req.user.role === ROLES.ADMIN;
    const order = await ordersService.getUserOrderById(req.user.id, req.params.id, isAdmin);
    res.json({ success: true, order });
});
const listAllOrders = asyncHandler(async (_req, res) => {
    const orders = await ordersService.listAllOrders();
    res.json({ success: true, orders });
});
const updateOrderStatus = asyncHandler(async (req, res) => {
    const order = await ordersService.updateOrderStatus(req.params.id, req.body);
    res.json({
        success: true,
        message: "Order status updated successfully",
        order,
    });
});
const sellerUpdateOrderStatus = asyncHandler(async (req, res) => {
    const order = await ordersService.sellerUpdateOrderStatus(req.user.id, req.params.id, req.body);
    res.json({
        success: true,
        message: "Shop order status updated",
        order,
    });
});
const cancelMyOrder = asyncHandler(async (req, res) => {
    const order = await ordersService.cancelMyOrder(req.user.id, req.params.id, req.body.reason);
    res.json({
        success: true,
        message: "Order cancelled successfully",
        order,
    });
});
const requestReturn = asyncHandler(async (req, res) => {
    const order = await ordersService.requestReturn(req.user.id, req.params.id, req.body);
    res.json({
        success: true,
        message: "Return/refund request submitted",
        order,
    });
});
const resolveReturn = asyncHandler(async (req, res) => {
    const order = await ordersService.resolveReturn(req.params.id, req.body);
    res.json({
        success: true,
        message: "Return request updated",
        order,
    });
});
const openDispute = asyncHandler(async (req, res) => {
    const order = await ordersService.openDispute(req.user.id, req.params.id, req.body.reason);
    res.json({ success: true, message: "Dispute escalated to platform", order });
});
const resolveDispute = asyncHandler(async (req, res) => {
    const order = await ordersService.resolveDispute(req.params.id, req.body, req.user);
    res.json({ success: true, message: "Dispute resolved", order });
});
const paymentWebhook = asyncHandler(async (req, res) => {
    const signature = req.header("x-payment-signature");
    const order = await ordersService.handlePaymentWebhook(req.body, signature);
    res.json({ success: true, order });
});
const deleteOrder = asyncHandler(async (req, res) => {
    await ordersService.deleteOrder(req.params.id);
    res.json({
        success: true,
        message: "Order deleted successfully",
    });
});
module.exports = {
    createOrder,
    listMyOrders,
    getOrderById,
    listAllOrders,
    updateOrderStatus,
    sellerUpdateOrderStatus,
    cancelMyOrder,
    requestReturn,
    resolveReturn,
    openDispute,
    resolveDispute,
    paymentWebhook,
    deleteOrder,
};
//# sourceMappingURL=orders.controller.js.map