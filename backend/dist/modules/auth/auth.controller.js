"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const authService = require("./auth.service");
const usersService = require("../users/users.service");
const { asyncHandler } = require("../../common/utils/async-handler");
const REFRESH_COOKIE_NAME = "faxhion_refresh_token";
const signup = asyncHandler(async (req, res) => {
    const { user, accessToken, refreshToken } = await authService.signup(req.body);
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, authService.getRefreshCookieOptions());
    res.status(201).json({
        success: true,
        accessToken,
        user,
    });
});
const login = asyncHandler(async (req, res) => {
    const { user, accessToken, refreshToken } = await authService.login(req.body);
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, authService.getRefreshCookieOptions());
    res.json({
        success: true,
        accessToken,
        user,
    });
});
const refresh = asyncHandler(async (req, res) => {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    const { user, accessToken, refreshToken } = await authService.refresh(token);
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, authService.getRefreshCookieOptions());
    res.json({
        success: true,
        accessToken,
        user,
    });
});
const logout = asyncHandler(async (req, res) => {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    await authService.revokeRefreshToken(token);
    res.clearCookie(REFRESH_COOKIE_NAME, authService.getRefreshCookieOptions());
    res.json({
        success: true,
        message: "Logged out successfully",
    });
});
const me = asyncHandler(async (req, res) => {
    const user = await usersService.getProfile(req.user.id);
    res.json({
        success: true,
        user,
    });
});
const forgotPassword = asyncHandler(async (req, res) => {
    const result = await authService.requestPasswordReset(req.body.email);
    res.json({
        success: true,
        message: "If an account exists for this email, a 6-digit OTP has been sent.",
        ...(result.devOtp ? { devOtp: result.devOtp } : {}),
    });
});
const resetPassword = asyncHandler(async (req, res) => {
    await authService.resetPassword(req.body);
    res.json({
        success: true,
        message: "Password has been reset successfully. Please log in again.",
    });
});
module.exports = {
    signup,
    login,
    refresh,
    logout,
    me,
    forgotPassword,
    resetPassword,
};
//# sourceMappingURL=auth.controller.js.map