import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Card, Statistic, Button, Table, Tag, Spin } from "antd";
import {
  DownloadOutlined,
  FileExcelOutlined,
  DollarOutlined,
  ShoppingOutlined,
  TeamOutlined,
  ShopOutlined,
} from "@ant-design/icons";
import { analyticsApi } from "@/lib/api/analytics.api";

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi
      .getOverview()
      .then((res) => setData(res))
      .catch((err) => toast.error(err.message || "Failed to load analytics"))
      .finally(() => setLoading(false));
  }, []);

  const handleExport = async () => {
    try {
      await analyticsApi.downloadOrdersCsv();
      toast.success("Orders CSV exported");
    } catch (err) {
      toast.error(err.message || "Failed to export CSV");
    }
  };

  const handleExportExcel = async () => {
    try {
      await analyticsApi.downloadExcelReport();
      toast.success("Excel report (.xlsx) exported");
    } catch (err) {
      toast.error(err.message || "Failed to export Excel");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spin size="large" />
      </div>
    );
  }
  if (!data) return <Card>No analytics available.</Card>;

  const { kpis, dailyRevenue, statusBreakdown, topProducts, lowStockProducts } =
    data;
  const maxDaily = Math.max(1, ...dailyRevenue.map((d) => d.revenue));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="m-0 text-xl font-bold text-slate-900 dark:text-slate-100">
          Marketplace Analytics Dashboard
        </h1>
        <div className="flex gap-2 flex-wrap">
          <Button icon={<DownloadOutlined />} onClick={handleExport}>
            Export CSV
          </Button>
          <Button
            type="primary"
            icon={<FileExcelOutlined />}
            onClick={handleExportExcel}
            className="bg-emerald-600 hover:bg-emerald-700 border-0"
          >
            Export Excel (.xlsx)
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card size="small" className="shadow-sm">
          <Statistic
            title="Total GMV Revenue"
            value={kpis.totalRevenue}
            prefix={<DollarOutlined className="text-[#F57224]" />}
            valueStyle={{ color: "#F57224", fontWeight: 700 }}
          />
        </Card>
        <Card size="small" className="shadow-sm">
          <Statistic
            title="Platform Commission"
            value={kpis.totalPlatformCommission}
            prefix="$"
            valueStyle={{ color: "#10b981", fontWeight: 700 }}
          />
        </Card>
        <Card size="small" className="shadow-sm">
          <Statistic
            title="Total Orders"
            value={kpis.totalOrders}
            prefix={<ShoppingOutlined className="text-[#0F146D]" />}
          />
        </Card>
        <Card size="small" className="shadow-sm">
          <Statistic
            title="Users / Active Shops"
            value={`${kpis.totalUsers} / ${kpis.totalActiveShops}`}
            prefix={<TeamOutlined className="text-[#2ABBE8]" />}
          />
        </Card>
      </div>

      {/* 7-Day Revenue Chart */}
      <Card title="Last 7 Days Revenue" size="small" className="shadow-sm">
        <div className="flex items-end gap-3 h-44 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-md">
          {dailyRevenue.map((day) => {
            const heightPct = Math.max(
              6,
              Math.round((day.revenue / maxDaily) * 100)
            );
            return (
              <div
                key={day.date}
                className="flex-1 flex flex-col items-center justify-end gap-1.5 h-full"
              >
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  ${day.revenue}
                </span>
                <div
                  className="w-full max-w-[44px] bg-gradient-to-t from-[#0F146D] to-[#F57224] rounded-t"
                  style={{ height: `${heightPct}%` }}
                />
                <span className="text-[11px] text-slate-500">
                  {day.date.slice(5)}
                </span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Bottom Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card
          title="Top Selling Products"
          size="small"
          className="lg:col-span-7 shadow-sm"
        >
          <Table
            rowKey="id"
            size="small"
            pagination={false}
            dataSource={topProducts}
            columns={[
              { title: "Product", dataIndex: "name" },
              {
                title: "Price",
                dataIndex: "new_price",
                render: (v) => <span className="text-[#F57224] font-semibold">${v}</span>,
              },
              {
                title: "Sold",
                dataIndex: "soldCount",
                render: (v) => <Tag color="orange">{v}</Tag>,
              },
            ]}
          />
        </Card>

        <Card
          title="Order Status & Low Stock Alerts (≤ 15)"
          size="small"
          className="lg:col-span-5 shadow-sm space-y-4"
        >
          <div className="flex flex-wrap gap-2 mb-4">
            {Object.entries(statusBreakdown).map(([st, count]) => (
              <Tag key={st} color="blue" className="uppercase font-semibold">
                {st}: {String(count)}
              </Tag>
            ))}
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="text-sm text-emerald-600 font-medium">
              All products have healthy inventory.
            </div>
          ) : (
            <div className="space-y-2">
              {lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between text-sm p-2 rounded bg-red-50 dark:bg-red-950/20"
                >
                  <span className="truncate pr-2">{p.name}</span>
                  <Tag color="red" className="m-0 font-bold">
                    {p.stock} left
                  </Tag>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
