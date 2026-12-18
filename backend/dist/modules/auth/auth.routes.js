"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express = require("express");
const authController = require("./auth.controller");
const { authenticate } = require("../../common/middlewares/auth.middleware");
const { validate } = require("../../common/middlewares/validate.middleware");
const { authRateLimiter } = require("../../common/middlewares/rate-limit.middleware");
const { signupSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema, } = require("./auth.validation");
const router = express.Router();
/**
 * @swagger
 * /auth/signup:
 *   post:
 *     summary: Register a new customer account
 *     tags: [Auth]
 */
router.post("/signup", authRateLimiter, validate(signupSchema), authController.signup);
/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Authenticate user and issue JWT tokens
 *     tags: [Auth]
 */
router.post("/login", authRateLimiter, validate(loginSchema), authController.login);
/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Refresh access token using HttpOnly refresh cookie
 *     tags: [Auth]
 */
router.post("/refresh", authController.refresh);
/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Clear refresh token cookie
 *     tags: [Auth]
 */
router.post("/logout", authController.logout);
/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Get currently authenticated user
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 */
router.get("/me", authenticate, authController.me);
router.post("/forgot-password", authRateLimiter, validate(forgotPasswordSchema), authController.forgotPassword);
router.post("/reset-password", authRateLimiter, validate(resetPasswordSchema), authController.resetPassword);
module.exports = router;
//# sourceMappingURL=auth.routes.js.map