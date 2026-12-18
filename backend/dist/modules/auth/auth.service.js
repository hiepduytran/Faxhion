"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { prisma } = require("../../config/database");
const { env } = require("../../config/env");
const { ROLES } = require("../../common/constants/enums");
const { toSafeUser } = require("../../common/utils/serializers");
const { AppError } = require("../../common/errors/app-error");
function isBcryptHash(value) {
    return typeof value === "string" && /^\$2[aby]\$\d{2}\$/.test(value);
}
function buildTokenPayload(user) {
    return {
        sub: user.id,
        username: user.username,
        email: user.email,
        role: user.role || ROLES.CUSTOMER,
        tv: user.tokenVersion || 0,
    };
}
function issueTokens(user) {
    const payload = buildTokenPayload(user);
    const accessToken = jwt.sign(payload, env.jwt.accessSecret, {
        expiresIn: env.jwt.accessExpiresIn,
    });
    const refreshToken = jwt.sign({ sub: payload.sub, tv: payload.tv }, env.jwt.refreshSecret, { expiresIn: env.jwt.refreshExpiresIn });
    return { accessToken, refreshToken };
}
function getRefreshCookieOptions() {
    return {
        httpOnly: true,
        secure: env.isProduction,
        sameSite: env.isProduction ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/",
    };
}
async function signup({ username, email, password, phoneNumber, address }) {
    const normalizedEmail = email.toLowerCase();
    const existing = await prisma.user.findUnique({
        where: { email: normalizedEmail },
    });
    if (existing) {
        throw new AppError(409, "Existing user found with same email address", "Conflict");
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
        data: {
            username,
            email: normalizedEmail,
            password: hashedPassword,
            role: ROLES.CUSTOMER,
            isActive: true,
            tokenVersion: 0,
            phoneNumber: phoneNumber || "",
            address: address || "",
            cartData: {},
        },
    });
    const tokens = issueTokens(user);
    return {
        user: toSafeUser(user),
        ...tokens,
    };
}
async function login({ email, password }) {
    const normalizedEmail = email.toLowerCase();
    const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
    });
    if (!user) {
        throw new AppError(401, "Invalid email or password", "Unauthorized");
    }
    if (user.isActive === false) {
        throw new AppError(403, "Account is deactivated", "Forbidden");
    }
    let passwordMatches = false;
    if (isBcryptHash(user.password)) {
        passwordMatches = await bcrypt.compare(password, user.password);
    }
    else {
        passwordMatches = user.password === password;
        if (passwordMatches) {
            const hashedPassword = await bcrypt.hash(password, 10);
            await prisma.user.update({
                where: { id: user.id },
                data: { password: hashedPassword },
            });
        }
    }
    if (!passwordMatches) {
        throw new AppError(401, "Invalid email or password", "Unauthorized");
    }
    const tokens = issueTokens(user);
    return {
        user: toSafeUser(user),
        ...tokens,
    };
}
async function refresh(refreshToken) {
    if (!refreshToken) {
        throw new AppError(401, "Refresh token missing", "Unauthorized");
    }
    let decoded;
    try {
        decoded = jwt.verify(refreshToken, env.jwt.refreshSecret);
    }
    catch {
        throw new AppError(401, "Invalid or expired refresh token", "Unauthorized");
    }
    const user = await prisma.user.findUnique({ where: { id: decoded.sub } });
    if (!user || user.isActive === false) {
        throw new AppError(401, "User no longer active", "Unauthorized");
    }
    if ((user.tokenVersion || 0) !== (decoded.tv || 0)) {
        throw new AppError(401, "Refresh token has been revoked", "Unauthorized");
    }
    const tokens = issueTokens(user);
    return {
        user: toSafeUser(user),
        ...tokens,
    };
}
async function revokeRefreshToken(refreshToken) {
    if (!refreshToken)
        return;
    try {
        const decoded = jwt.verify(refreshToken, env.jwt.refreshSecret);
        if (decoded?.sub) {
            await prisma.user.update({
                where: { id: decoded.sub },
                data: { tokenVersion: { increment: 1 } },
            });
        }
    }
    catch {
        // Ignore expired/invalid tokens on logout
    }
}
async function requestPasswordReset(email) {
    const normalizedEmail = email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user) {
        // Do not leak user existence in production
        return { sent: true };
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    await prisma.passwordReset.create({
        data: {
            email: normalizedEmail,
            code,
            expiresAt,
            used: false,
        },
    });
    if (!env.isProduction) {
        console.log(`[Auth][DEV OTP] Password reset OTP for ${normalizedEmail}: ${code}`);
        return { sent: true, devOtp: code };
    }
    return { sent: true };
}
async function resetPassword({ email, code, newPassword }) {
    const normalizedEmail = email.toLowerCase();
    const record = await prisma.passwordReset.findFirst({
        where: {
            email: normalizedEmail,
            code,
            used: false,
            expiresAt: { gt: new Date() },
        },
        orderBy: { createdAt: "desc" },
    });
    if (!record) {
        throw new AppError(400, "Invalid or expired OTP code", "Bad Request");
    }
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user) {
        throw new AppError(404, "User not found", "Not Found");
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.$transaction([
        prisma.user.update({
            where: { id: user.id },
            data: {
                password: hashedPassword,
                tokenVersion: { increment: 1 },
            },
        }),
        prisma.passwordReset.update({
            where: { id: record.id },
            data: { used: true },
        }),
    ]);
    return { reset: true };
}
module.exports = {
    signup,
    login,
    refresh,
    revokeRefreshToken,
    requestPasswordReset,
    resetPassword,
    getRefreshCookieOptions,
};
//# sourceMappingURL=auth.service.js.map