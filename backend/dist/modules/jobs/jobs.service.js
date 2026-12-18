"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { Queue, Worker } = require("bullmq");
const { env } = require("../../config/env");
const { prisma } = require("../../config/database");
const { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } = require("../../common/constants/enums");
const { notifyUser } = require("../notifications/notifications.service");
const QUEUE_NAME = "faxhion-background-jobs";
let queue = null;
let worker = null;
function parseRedisConnection() {
    const url = new URL(env.redisUrl);
    const isTls = url.protocol === "rediss:";
    return {
        host: url.hostname,
        port: Number(url.port) || 6379,
        username: url.username ? decodeURIComponent(url.username) : undefined,
        password: url.password ? decodeURIComponent(url.password) : undefined,
        tls: isTls ? {} : undefined,
        maxRetriesPerRequest: null,
    };
}
async function expireUnpaidOrders() {
    const cutoff = new Date(Date.now() - 30 * 60 * 1000);
    const expiredOrders = await prisma.order.findMany({
        where: {
            status: ORDER_STATUS.PENDING,
            paymentStatus: PAYMENT_STATUS.UNPAID,
            paymentMethod: { not: PAYMENT_METHOD.COD },
            createdAt: { lt: cutoff },
        },
    });
    for (const order of expiredOrders) {
        await prisma.$transaction(async (tx) => {
            for (const item of order.products) {
                await tx.product.updateMany({
                    where: { productId: item.productId },
                    data: { stock: { increment: item.quantity } },
                });
            }
            const history = Array.isArray(order.statusHistory) ? [...order.statusHistory] : [];
            history.push({
                status: ORDER_STATUS.CANCELLED,
                note: "Auto-cancelled: payment timeout (30 minutes)",
                at: new Date(),
            });
            await tx.order.update({
                where: { id: order.id },
                data: {
                    status: ORDER_STATUS.CANCELLED,
                    cancelReason: "Payment timeout (auto-cancelled by BullMQ)",
                    statusHistory: history,
                },
            });
        });
        await notifyUser(order.user.userId, {
            title: "Order Auto-Cancelled",
            message: `Order ${order.orderCode || order.id} was cancelled because payment was not completed within 30 minutes.`,
            type: "ORDER",
            link: `/order_detail/${order.id}`,
        });
    }
    return expiredOrders.length;
}
async function releaseMaturedEscrow() {
    const now = new Date();
    const matured = await prisma.order.findMany({
        where: {
            status: ORDER_STATUS.COMPLETED,
            sellerSettled: true,
            escrowReleased: false,
            escrowReleaseAt: { lte: now },
            NOT: { disputeStatus: "OPEN" },
        },
    });
    for (const order of matured) {
        if (!order.shopId || order.sellerNetAmount <= 0)
            continue;
        await prisma.$transaction([
            prisma.shop.update({
                where: { id: order.shopId },
                data: {
                    pendingBalance: { decrement: order.sellerNetAmount },
                    balance: { increment: order.sellerNetAmount },
                },
            }),
            prisma.order.update({
                where: { id: order.id },
                data: { escrowReleased: true },
            }),
        ]);
        const shop = await prisma.shop.findUnique({ where: { id: order.shopId } });
        if (shop) {
            await notifyUser(shop.ownerId, {
                title: "Escrow Funds Released",
                message: `$${order.sellerNetAmount} from order ${order.orderCode} is now available for payout.`,
                type: "PAYOUT",
                link: "/seller/dashboard",
            });
        }
    }
    return matured.length;
}
async function remindAbandonedCarts() {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const users = await prisma.user.findMany({
        where: {
            isActive: true,
            cartUpdatedAt: { lte: cutoff },
        },
        select: { id: true, cartData: true },
    });
    let reminded = 0;
    for (const u of users) {
        const cart = u.cartData && typeof u.cartData === "object" ? u.cartData : {};
        const count = Object.values(cart).reduce((s, q) => s + (Number(q) > 0 ? Number(q) : 0), 0);
        if (count > 0) {
            await notifyUser(u.id, {
                title: "Items waiting in your cart!",
                message: `You still have ${count} item(s) in your cart. Complete your checkout and use code WELCOME10!`,
                type: "PROMO",
                link: "/cart",
            });
            await prisma.user.update({
                where: { id: u.id },
                data: { cartUpdatedAt: null },
            });
            reminded += 1;
        }
    }
    return reminded;
}
async function initJobs() {
    if (!env.enableWorker)
        return;
    try {
        const connection = parseRedisConnection();
        queue = new Queue(QUEUE_NAME, { connection });
        worker = new Worker(QUEUE_NAME, async (job) => {
            if (job.name === "expire-unpaid-orders") {
                const count = await expireUnpaidOrders();
                if (count > 0)
                    console.log(`[Jobs] Auto-cancelled ${count} expired unpaid orders`);
            }
            else if (job.name === "release-escrow") {
                const count = await releaseMaturedEscrow();
                if (count > 0)
                    console.log(`[Jobs] Released escrow for ${count} orders`);
            }
            else if (job.name === "abandoned-cart-reminder") {
                const count = await remindAbandonedCarts();
                if (count > 0)
                    console.log(`[Jobs] Sent ${count} abandoned cart reminders`);
            }
        }, { connection });
        worker.on("failed", (job, err) => {
            console.error(`[Jobs] Job ${job?.name} failed:`, err.message);
        });
        const schedules = [
            { name: "expire-unpaid-orders", pattern: "*/5 * * * *", id: "cron-expire-unpaid-orders" },
            { name: "release-escrow", pattern: "*/15 * * * *", id: "cron-release-escrow" },
            { name: "abandoned-cart-reminder", pattern: "0 */6 * * *", id: "cron-abandoned-carts" },
        ];
        for (const s of schedules) {
            queue
                .add(s.name, {}, { repeat: { pattern: s.pattern }, jobId: s.id, removeOnComplete: true })
                .catch((err) => console.warn(`[Jobs] Could not schedule ${s.name}:`, err.message));
        }
        console.log("[Jobs] BullMQ worker initialized (expire-orders, release-escrow, abandoned-carts)");
    }
    catch (err) {
        console.warn("[Jobs] BullMQ skipped:", err.message);
    }
}
async function closeJobs() {
    if (worker)
        await worker.close();
    if (queue)
        await queue.close();
}
module.exports = {
    initJobs,
    closeJobs,
    expireUnpaidOrders,
    releaseMaturedEscrow,
    remindAbandonedCarts,
};
//# sourceMappingURL=jobs.service.js.map