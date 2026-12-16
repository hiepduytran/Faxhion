import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import "../CategoryManagement/CategoryManagement.css";
import { shopsApi } from "@/lib/api/shops.api";

const ShopManagement = () => {
  const [shops, setShops] = useState([]);
  const [payouts, setPayouts] = useState([]);

  const loadData = async () => {
    try {
      const res = await shopsApi.listAdmin();
      setShops(res.shops || []);
      setPayouts(res.payouts || []);
    } catch (error) {
      toast.error(error.message || "Failed to load shops");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleShopStatus = async (shopId, status) => {
    try {
      await shopsApi.updateStatusAdmin(shopId, { status });
      toast.success(`Shop marked as ${status}`);
      await loadData();
    } catch (error) {
      toast.error(error.message || "Failed to update shop");
    }
  };

  const handlePayout = async (payoutId, status) => {
    try {
      await shopsApi.processPayoutAdmin(payoutId, { status });
      toast.success(`Payout marked as ${status}`);
      await loadData();
    } catch (error) {
      toast.error(error.message || "Failed to process payout");
    }
  };

  return (
    <div className="admin-panel-card">
      <h1>Marketplace Shops &amp; Seller Payouts</h1>

      <h3>Registered Shops ({shops.length})</h3>
      <table className="admin-table" style={{ marginBottom: "32px" }}>
        <thead>
          <tr>
            <th>Shop Name</th>
            <th>Owner</th>
            <th>Commission</th>
            <th>Wallet Balance</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {shops.map((s) => (
            <tr key={s.id}>
              <td><strong>{s.name}</strong> (/{s.slug})</td>
              <td>{s.ownerName}</td>
              <td>{(s.commissionRate * 100).toFixed(0)}%</td>
              <td>${(s.balance || 0).toFixed(2)}</td>
              <td>
                <span className={`admin-badge ${s.status === "ACTIVE" ? "active" : "inactive"}`}>
                  {s.status}
                </span>
              </td>
              <td>
                {s.status !== "ACTIVE" && (
                  <button
                    type="button"
                    className="admin-action-btn"
                    onClick={() => handleShopStatus(s.id, "ACTIVE")}
                  >
                    Approve
                  </button>
                )}
                {s.status !== "SUSPENDED" && (
                  <button
                    type="button"
                    className="admin-action-btn danger"
                    onClick={() => handleShopStatus(s.id, "SUSPENDED")}
                  >
                    Suspend
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Seller Payout Requests ({payouts.length})</h3>
      <table className="admin-table">
        <thead>
          <tr>
            <th>Shop</th>
            <th>Amount</th>
            <th>Bank Info</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {payouts.map((p) => (
            <tr key={p.id}>
              <td>{p.shopName}</td>
              <td><strong>${p.amount}</strong></td>
              <td>{p.bankInfo}</td>
              <td>{p.status}</td>
              <td>
                {p.status === "PENDING" && (
                  <>
                    <button
                      type="button"
                      className="admin-action-btn"
                      onClick={() => handlePayout(p.id, "PAID")}
                    >
                      Mark Paid
                    </button>
                    <button
                      type="button"
                      className="admin-action-btn danger"
                      onClick={() => handlePayout(p.id, "REJECTED")}
                    >
                      Reject
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ShopManagement;
