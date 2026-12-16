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
  const addresses = await usersService.deleteAddress(
    req.user.id,
    req.params.addressId
  );
  res.json({
    success: true,
    message: "Address removed successfully",
    addresses,
  });
});

const setDefaultAddress = asyncHandler(async (req, res) => {
  const addresses = await usersService.setDefaultAddress(
    req.user.id,
    req.params.addressId
  );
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
  const data = await usersService.toggleWishlist(
    req.user.id,
    req.params.productId
  );
  res.json({
    success: true,
    message: data.added ? "Added to wishlist" : "Removed from wishlist",
    ...data,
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
};
