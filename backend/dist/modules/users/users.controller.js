"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const usersService = require("./users.service");
const { asyncHandler } = require("../../common/utils/async-handler");
const getMe = asyncHandler(async (req, res) => {
    const userData = await usersService.getProfile(req.user.id);
    res.json({ success: true, userData });
});
const updateMe = asyncHandler(async (req, res) => {
    const userData = await usersService.updateProfile(req.user.id, req.body);
    res.json({
        success: true,
        message: "User information updated successfully",
        userData,
    });
});
const updateCheckoutInfo = asyncHandler(async (req, res) => {
    const userData = await usersService.updateCheckoutInfo(req.user.id, req.body);
    res.json({
        success: true,
        message: "Checkout information updated successfully",
        userData,
    });
});
const listAddresses = asyncHandler(async (req, res) => {
    const addresses = await usersService.listAddresses(req.user.id);
    res.json({ success: true, addresses });
});
const addAddress = asyncHandler(async (req, res) => {
    const addresses = await usersService.addAddress(req.user.id, req.body);
    res.status(201).json({
        success: true,
        message: "Address added successfully",
        addresses,
    });
});
const deleteAddress = asyncHandler(async (req, res) => {
    const addresses = await usersService.deleteAddress(req.user.id, req.params.addressId);
    res.json({
        success: true,
        message: "Address removed successfully",
        addresses,
    });
});
const setDefaultAddress = asyncHandler(async (req, res) => {
    const addresses = await usersService.setDefaultAddress(req.user.id, req.params.addressId);
    res.json({
        success: true,
        message: "Default address updated",
        addresses,
    });
});
const getWishlist = asyncHandler(async (req, res) => {
    const data = await usersService.getWishlist(req.user.id);
    res.json({ success: true, ...data });
});
const toggleWishlist = asyncHandler(async (req, res) => {
    const data = await usersService.toggleWishlist(req.user.id, req.params.productId);
    res.json({
        success: true,
        message: data.added ? "Added to wishlist" : "Removed from wishlist",
        ...data,
    });
});
const listUsersAdmin = asyncHandler(async (req, res) => {
    const users = await usersService.listUsersAdmin(req.query.search || "");
    res.json({ success: true, users });
});
const adminUpdateUser = asyncHandler(async (req, res) => {
    const userData = await usersService.adminUpdateUser(req.params.id, req.body, req.user, req.ip);
    res.json({ success: true, message: "User updated successfully", userData });
});
const deleteMyAccount = asyncHandler(async (req, res) => {
    await usersService.anonymizeMyAccount(req.user.id);
    res.clearCookie("faxhion_refresh_token", { path: "/" });
    res.json({
        success: true,
        message: "Your account has been anonymized and deactivated",
    });
});
module.exports = {
    getMe,
    updateMe,
    updateCheckoutInfo,
    listAddresses,
    addAddress,
    deleteAddress,
    setDefaultAddress,
    getWishlist,
    toggleWishlist,
    listUsersAdmin,
    adminUpdateUser,
    deleteMyAccount,
};
//# sourceMappingURL=users.controller.js.map