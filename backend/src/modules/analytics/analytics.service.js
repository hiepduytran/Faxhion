const { prisma } = require("../../config/database");
const { ORDER_STATUS, SHOP_STATUS } = require("../../common/constants/enums");
const { toApiProduct } = require("../../common/utils/serializers");

async function getAdminOverview() {
  const [
    totalUsers,
    totalActiveProducts,
    totalActiveShops,
    orders,
    lowStockProducts,
    topProducts,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.shop.count({ where: { status: SHOP_STATUS.ACTIVE } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.product.findMany({
      where: { isActive: true, stock: { lte: 15 } },
      orderBy: { stock: "asc" },
      take: 10,
    }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ soldCount: "desc" }, { productId: "asc" }],
      take: 5,
    }),
  ]);

  const validOrders = orders.filter(
    (o) => ![ORDER_STATUS.CANCELLED, ORDER_STATUS.REFUNDED].includes(o.status)
  );

  const totalRevenue =
    Math.round(validOrders.reduce((sum, o) => sum + (o.total || 0), 0) * 100) / 100;
  const totalPlatformCommission =
    Math.round(validOrders.reduce((sum, o) => sum + (o.platformFee || 0), 0) * 100) / 100;

  // Order status breakdown
  const statusBreakdown = {};
  for (const o of orders) {
    statusBreakdown[o.status] = (statusBreakdown[o.status] || 0) + 1;
  }

  // Last 7 days daily revenue series
  const dailyMap = new Map();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dailyMap.set(key, { date: key, revenue: 0, orders: 0 });
  }

  for (const o of validOrders) {
    const key = new Date(o.createdAt || o.date).toISOString().slice(0, 10);
    if (dailyMap.has(key)) {
      const entry = dailyMap.get(key);
      entry.revenue = Math.round((entry.revenue + (o.total || 0)) * 100) / 100;
      entry.orders += 1;
    }
  }

  return {
    kpis: {
      totalRevenue,
      totalPlatformCommission,
      totalOrders: orders.length,
      totalUsers,
      totalActiveProducts,
      totalActiveShops,
    },
    statusBreakdown,
    dailyRevenue: Array.from(dailyMap.values()),
    topProducts: topProducts.map(toApiProduct),
    lowStockProducts: lowStockProducts.map(toApiProduct),
  };
}

async function exportOrdersCsv() {
  const orders = await prisma.order.findMany({ orderBy: { createdAt: "desc" } });
  const header = [
    "OrderCode",
    "Date",
    "Customer",
    "Shop",
    "Status",
    "PaymentMethod",
    "PaymentStatus",
    "Subtotal",
    "Discount",
    "ShippingFee",
    "Total",
    "PlatformFee",
  ];

  const rows = orders.map((o) => [
    o.orderCode || o.id,
    new Date(o.createdAt || o.date).toISOString(),
    `"${String(o.user?.username || "").replace(/"/g, '""')}"`,
    `"${String(o.shopName || "Faxhion Official").replace(/"/g, '""')}"`,
    o.status,
    o.paymentMethod,
    o.paymentStatus,
    o.subtotal ?? 0,
    o.discountAmount ?? 0,
    o.shippingFee ?? 0,
    o.total ?? 0,
    o.platformFee ?? 0,
  ]);

  return [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

module.exports = {
  getAdminOverview,
  exportOrdersCsv,
};
