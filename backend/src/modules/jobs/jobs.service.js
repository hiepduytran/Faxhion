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
  return {
    host: url.hostname,
    port: Number(url.port) || 6379,
    password: url.password || undefined,
    maxRetriesPerRequest: null,
  };
}

async function expireUnpaidOrders() {
  const cutoff = new Date(Date.now() - 30 * 60 * 1000); // 30 minutes ago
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

async function initJobs() {
  if (!env.enableWorker) return;

  try {
    const connection = parseRedisConnection();
    queue = new Queue(QUEUE_NAME, { connection });

    worker = new Worker(
      QUEUE_NAME,
      async (job) => {
        if (job.name === "expire-unpaid-orders") {
          const count = await expireUnpaidOrders();
          if (count > 0) {
            console.log(`[Jobs] Auto-cancelled ${count} expired unpaid orders`);
          }
        }
      },
      { connection }
    );

    worker.on("failed", (job, err) => {
      console.error(`[Jobs] Job ${job?.name} failed:`, err.message);
    });

    // Register repeatable cron non-blockingly
    queue
      .add(
        "expire-unpaid-orders",
        {},
        {
          repeat: { pattern: "*/5 * * * *" },
          jobId: "cron-expire-unpaid-orders",
          removeOnComplete: true,
        }
      )
      .catch((err) => console.warn("[Jobs] Could not schedule cron:", err.message));

    console.log("[Jobs] BullMQ worker initialized (auto-cancel unpaid orders every 5m)");
  } catch (err) {
    console.warn("[Jobs] BullMQ skipped:", err.message);
  }
}

async function closeJobs() {
  if (worker) await worker.close();
  if (queue) await queue.close();
}

module.exports = {
  initJobs,
  closeJobs,
  expireUnpaidOrders,
};
