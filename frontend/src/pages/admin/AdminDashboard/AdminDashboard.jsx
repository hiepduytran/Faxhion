import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import "../CategoryManagement/CategoryManagement.css";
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

  if (loading) return <div className="admin-panel-card">Loading analytics...</div>;
  if (!data) return <div className="admin-panel-card">No analytics available.</div>;

  const { kpis, dailyRevenue, statusBreakdown, topProducts, lowStockProducts } = data;
  const maxDaily = Math.max(1, ...dailyRevenue.map((d) => d.revenue));

  return (
    <div className="admin-panel-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h1 style={{ margin: 0 }}>Marketplace Analytics Dashboard</h1>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button type="button" className="admin-primary-btn" onClick={handleExport}>
            Export CSV
          </button>
          <button type="button" className="admin-primary-btn" onClick={handleExportExcel} style={{ background: "#059669" }}>
            Export Excel (.xlsx)
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "14px", marginBottom: "28px" }}>
        <div style={{ padding: "16px", borderRadius: "8px", background: "#eef2ff" }}>
          <div style={{ fontSize: "12px", color: "#4338ca" }}>Total GMV Revenue</div>
          <div style={{ fontSize: "24px", fontWeight: 700 }}>${kpis.totalRevenue}</div>
        </div>
        <div style={{ padding: "16px", borderRadius: "8px", background: "#ecfdf5" }}>
          <div style={{ fontSize: "12px", color: "#047857" }}>Platform Commission</div>
          <div style={{ fontSize: "24px", fontWeight: 700 }}>${kpis.totalPlatformCommission}</div>
        </div>
        <div style={{ padding: "16px", borderRadius: "8px", background: "#fefce8" }}>
          <div style={{ fontSize: "12px", color: "#a16207" }}>Total Orders</div>
          <div style={{ fontSize: "24px", fontWeight: 700 }}>{kpis.totalOrders}</div>
        </div>
        <div style={{ padding: "16px", borderRadius: "8px", background: "#f3f4f6" }}>
          <div style={{ fontSize: "12px", color: "#374151" }}>Users / Shops</div>
          <div style={{ fontSize: "24px", fontWeight: 700 }}>
            {kpis.totalUsers} / {kpis.totalActiveShops}
          </div>
        </div>
      </div>

      <h3>Last 7 Days Revenue</h3>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "12px", height: "160px", padding: "16px", background: "#f9fafb", borderRadius: "8px", marginBottom: "28px" }}>
        {dailyRevenue.map((day) => {
          const heightPct = Math.max(6, Math.round((day.revenue / maxDaily) * 100));
          return (
            <div key={day.date} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", height: "100%", justifyContent: "flex-end" }}>
              <small style={{ fontSize: "11px", color: "#374151" }}>${day.revenue}</small>
              <div style={{ width: "100%", maxWidth: "42px", height: `${heightPct}%`, background: "#6079ff", borderRadius: "6px 6px 0 0" }} />
              <small style={{ fontSize: "11px", color: "#6b7280" }}>{day.date.slice(5)}</small>
            </div>
          );
        })}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
        <div>
          <h3>Top Selling Products</h3>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Sold</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>${p.new_price}</td>
                  <td><strong>{p.soldCount}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <h3>Order Status &amp; Low Stock Alerts (≤ 15)</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
            {Object.entries(statusBreakdown).map(([st, count]) => (
              <span key={st} className="admin-badge active">
                {st}: {count}
              </span>
            ))}
          </div>
          {lowStockProducts.length === 0 ? (
            <p style={{ color: "#166534", fontSize: "13px" }}>All products have healthy inventory.</p>
          ) : (
            <ul style={{ fontSize: "13px", paddingLeft: "18px" }}>
              {lowStockProducts.map((p) => (
                <li key={p.id}>
                  {p.name} — <strong style={{ color: "#dc2626" }}>{p.stock} left</strong>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
