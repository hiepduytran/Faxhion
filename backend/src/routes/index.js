const express = require("express");
const healthRoutes = require("../modules/health/health.routes");
const authRoutes = require("../modules/auth/auth.routes");
const usersRoutes = require("../modules/users/users.routes");
const productsRoutes = require("../modules/products/products.routes");
const categoriesRoutes = require("../modules/categories/categories.routes");
const couponsRoutes = require("../modules/coupons/coupons.routes");
const cartRoutes = require("../modules/cart/cart.routes");
const ordersRoutes = require("../modules/orders/orders.routes");
const reviewsRoutes = require("../modules/reviews/reviews.routes");
const uploadsRoutes = require("../modules/uploads/uploads.routes");
const shopsRoutes = require("../modules/shops/shops.routes");
const flashSalesRoutes = require("../modules/flash-sales/flash-sales.routes");
const chatRoutes = require("../modules/chat/chat.routes");
const notificationsRoutes = require("../modules/notifications/notifications.routes");
const analyticsRoutes = require("../modules/analytics/analytics.routes");

const router = express.Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/products", productsRoutes);
router.use("/categories", categoriesRoutes);
router.use("/coupons", couponsRoutes);
router.use("/cart", cartRoutes);
router.use("/orders", ordersRoutes);
router.use("/reviews", reviewsRoutes);
router.use("/uploads", uploadsRoutes);
router.use("/shops", shopsRoutes);
router.use("/flash-sales", flashSalesRoutes);
router.use("/chat", chatRoutes);
router.use("/notifications", notificationsRoutes);
router.use("/analytics", analyticsRoutes);

module.exports = router;
