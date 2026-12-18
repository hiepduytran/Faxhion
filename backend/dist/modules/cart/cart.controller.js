"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const cartService = require("./cart.service");
const { asyncHandler } = require("../../common/utils/async-handler");
const getCart = asyncHandler(async (req, res) => {
    const cartData = await cartService.getCart(req.user.id);
    res.json({ success: true, cartData });
});
const addItem = asyncHandler(async (req, res) => {
    const cartData = await cartService.addItem(req.user.id, req.body);
    res.json({ success: true, message: "Added to cart", cartData });
});
const mergeCart = asyncHandler(async (req, res) => {
    const cartData = await cartService.mergeGuestCart(req.user.id, req.body.items || {});
    res.json({ success: true, message: "Guest cart merged", cartData });
});
const removeItem = asyncHandler(async (req, res) => {
    const cartData = await cartService.removeItem(req.user.id, req.params.itemId);
    res.json({ success: true, message: "Removed from cart", cartData });
});
const clearCart = asyncHandler(async (req, res) => {
    const cartData = await cartService.clearCart(req.user.id);
    res.json({ success: true, message: "Cart cleared", cartData });
});
module.exports = {
    getCart,
    addItem,
    mergeCart,
    removeItem,
    clearCart,
};
//# sourceMappingURL=cart.controller.js.map