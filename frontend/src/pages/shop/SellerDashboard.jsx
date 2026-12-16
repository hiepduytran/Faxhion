import { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { shopsApi } from "@/lib/api/shops.api";
import { productsApi } from "@/lib/api/products.api";
import { uploadsApi } from "@/lib/api/uploads.api";
import { ordersApi } from "@/lib/api/orders.api";
import { couponsApi } from "@/lib/api/coupons.api";
import { ShopContext } from "@/context/ShopContext";
import { DISCOUNT_TYPE } from "@/constants/enums";

const defaultProductForm = {
  name: "",
  category: "women",
  old_price: "",
  new_price: "",
  stock: 50,
  description: "",
};

const defaultVoucherForm = {
  code: "",
  description: "",
  discountType: DISCOUNT_TYPE.PERCENT,
  discountValue: 10,
  minOrderAmount: 0,
  usageLimit: 100,
};

const SellerDashboard = () => {
  const { categories, refreshProducts } = useContext(ShopContext);
  const [activeTab, setActiveTab] = useState("overview"); // overview | products | orders | vouchers
  const [data, setData] = useState(null);
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [regForm, setRegForm] = useState({ name: "", description: "" });
  const [payoutForm, setPayoutForm] = useState({ amount: "", bankInfo: "" });
  const [productForm, setProductForm] = useState(defaultProductForm);
  const [productImage, setProductImage] = useState(null);
  const [voucherForm, setVoucherForm] = useState(defaultVoucherForm);
  const [submitting, setSubmitting] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [res, myVouchers] = await Promise.all([
        shopsApi.getMyDashboard(),
        couponsApi.listSellerMine().catch(() => []),
      ]);
      setData(res);
      setVouchers(myVouchers);
    } catch (error) {
      toast.error(error.message || "Failed to load seller portal");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await shopsApi.register(regForm);
      toast.success("Shop registration submitted! Waiting for admin approval.");
      await loadDashboard();
    } catch (error) {
      toast.error(error.message || "Failed to register shop");
    }
  };

  const handleRequestPayout = async (e) => {
    e.preventDefault();
    try {
      await shopsApi.requestPayout({
        amount: Number(payoutForm.amount),
        bankInfo: payoutForm.bankInfo,
      });
      toast.success("Payout request submitted");
      setPayoutForm({ amount: "", bankInfo: "" });
      await loadDashboard();
    } catch (error) {
      toast.error(error.message || "Failed to request payout");
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!productImage) {
      toast.error("Please choose a product image");
      return;
    }
    setSubmitting(true);
    try {
      const uploaded = await uploadsApi.uploadProductImage(productImage);
      await productsApi.create({
        ...productForm,
        image: uploaded.image_url,
        old_price: Number(productForm.old_price),
        new_price: Number(productForm.new_price),
        stock: Number(productForm.stock) || 50,
      });
      toast.success("Product published to your shop!");
      setProductForm(defaultProductForm);
      setProductImage(null);
      await loadDashboard();
      await refreshProducts();
    } catch (error) {
      toast.error(error.message || "Failed to publish product");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    try {
      await productsApi.remove(productId);
      toast.success("Product removed from your shop");
      await loadDashboard();
      await refreshProducts();
    } catch (error) {
      toast.error(error.message || "Failed to remove product");
    }
  };

  const handleUpdateOrderStatus = async (orderId, nextStatus) => {
    try {
      await ordersApi.sellerUpdateStatus(orderId, nextStatus);
      toast.success(`Order updated to ${nextStatus.toUpperCase()}`);
      await loadDashboard();
    } catch (error) {
      toast.error(error.message || "Failed to update order");
    }
  };

  const handleCreateVoucher = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await couponsApi.createSeller({
        ...voucherForm,
        discountValue: Number(voucherForm.discountValue),
        minOrderAmount: Number(voucherForm.minOrderAmount) || 0,
        usageLimit: voucherForm.usageLimit ? Number(voucherForm.usageLimit) : null,
      });
      toast.success("Shop voucher created!");
      setVoucherForm(defaultVoucherForm);
      await loadDashboard();
    } catch (error) {
      toast.error(error.message || "Failed to create voucher");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="fx-page-shell">Loading Seller Center...</div>;

  if (!data?.shop) {
    return (
      <div className="fx-page-shell">
        <div className="fx-card" style={{ maxWidth: "560px", margin: "0 auto" }}>
          <h1>Open Your Shop on Faxhion</h1>
          <p style={{ color: "var(--fx-muted)" }}>
            Become a Marketplace Seller and reach thousands of shoppers. Platform commission: 10%.
          </p>
          <form onSubmit={handleRegister} className="fx-form-stack">
            <input
              placeholder="Shop Name (e.g. Urban Streetwear)"
              value={regForm.name}
              onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
              required
            />
            <textarea
              placeholder="Shop Description"
              value={regForm.description}
              onChange={(e) => setRegForm({ ...regForm, description: e.target.value })}
              rows={3}
            />
            <button type="submit" className="fx-btn-primary">
              Submit Shop Application
            </button>
          </form>
        </div>
      </div>
    );
  }

  const { shop, products, orders, payouts } = data;
  const isActive = shop.status === "ACTIVE";

  return (
    <div className="fx-page-shell">
      <div className="fx-seller-header">
        <div>
          <h1 style={{ margin: 0 }}>{shop.name} — Seller Center</h1>
          <p style={{ color: "var(--fx-muted)", margin: "6px 0 0" }}>
            Status: <strong>{shop.status}</strong> • Commission: {(shop.commissionRate * 100).toFixed(0)}%
          </p>
        </div>
        {isActive && (
          <Link to={`/shop/${shop.slug}`} className="fx-btn-dark">
            View Public Storefront →
          </Link>
        )}
      </div>

      <div className="fx-tabs">
        {[
          { id: "overview", label: "Overview & Wallet" },
          { id: "products", label: `My Products (${products.length})` },
          { id: "orders", label: `Shop Orders (${orders.length})` },
          { id: "vouchers", label: `Shop Vouchers (${vouchers.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`fx-tab-btn ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <>
          <div className="fx-kpi-grid">
            <div className="fx-kpi-card indigo">
              <span>Available Wallet Balance</span>
              <strong>${shop.balance.toFixed(2)}</strong>
            </div>
            <div className="fx-kpi-card emerald">
              <span>Total Earned</span>
              <strong>${shop.totalEarned.toFixed(2)}</strong>
            </div>
            <div className="fx-kpi-card amber">
              <span>Products Listed</span>
              <strong>{products.length}</strong>
            </div>
            <div className="fx-kpi-card slate">
              <span>Shop Orders</span>
              <strong>{orders.length}</strong>
            </div>
          </div>

          {isActive && (
            <div className="fx-card" style={{ marginTop: "24px" }}>
              <h3>Request Wallet Payout</h3>
              <form onSubmit={handleRequestPayout} className="fx-inline-grid">
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="Amount ($)"
                  value={payoutForm.amount}
                  onChange={(e) => setPayoutForm({ ...payoutForm, amount: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="Bank Name & Account Number"
                  value={payoutForm.bankInfo}
                  onChange={(e) => setPayoutForm({ ...payoutForm, bankInfo: e.target.value })}
                  required
                />
                <button type="submit" className="fx-btn-primary">
                  Withdraw
                </button>
              </form>

              {payouts.length > 0 && (
                <ul style={{ marginTop: "14px", paddingLeft: "18px", fontSize: "14px" }}>
                  {payouts.map((p) => (
                    <li key={p.id}>
                      <strong>${p.amount}</strong> → {p.bankInfo} — <strong>{p.status}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </>
      )}

      {activeTab === "products" && (
        <div className="fx-card">
          <h3>Publish New Product to {shop.name}</h3>
          {!isActive ? (
            <p style={{ color: "#b45309" }}>Your shop must be approved (ACTIVE) before publishing products.</p>
          ) : (
            <form onSubmit={handleCreateProduct} className="fx-inline-grid" style={{ marginBottom: "24px" }}>
              <input
                placeholder="Product Name"
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                required
              />
              <select
                value={productForm.category}
                onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
              >
                {categories.length > 0 ? (
                  categories.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))
                ) : (
                  <>
                    <option value="women">Women</option>
                    <option value="men">Men</option>
                    <option value="kid">Kids</option>
                  </>
                )}
              </select>
              <input
                type="number"
                placeholder="Original Price ($)"
                value={productForm.old_price}
                onChange={(e) => setProductForm({ ...productForm, old_price: e.target.value })}
                required
              />
              <input
                type="number"
                placeholder="Sale Price ($)"
                value={productForm.new_price}
                onChange={(e) => setProductForm({ ...productForm, new_price: e.target.value })}
                required
              />
              <input
                type="number"
                placeholder="Stock"
                value={productForm.stock}
                onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                required
              />
              <input
                placeholder="Description"
                value={productForm.description}
                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setProductImage(e.target.files[0] || null)}
                required
              />
              <button type="submit" className="fx-btn-primary" disabled={submitting}>
                {submitting ? "Publishing..." : "Publish Product"}
              </button>
            </form>
          )}

          <div className="fx-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Sold</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <img src={p.image} alt={p.name} style={{ width: "40px", height: "40px", objectFit: "cover", borderRadius: "6px" }} />
                      {p.name}
                    </td>
                    <td>{p.category}</td>
                    <td>${p.new_price}</td>
                    <td>{p.stock}</td>
                    <td>{p.soldCount || 0}</td>
                    <td>
                      <button
                        type="button"
                        className="admin-action-btn danger"
                        onClick={() => handleDeleteProduct(p.id)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "orders" && (
        <div className="fx-card">
          <h3>Shop Orders &amp; Fulfillment</h3>
          <div className="fx-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order Code</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total / Net</th>
                  <th>Status</th>
                  <th>Quick Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td>
                      <strong>{o.orderCode || o._id}</strong>
                      {o.trackingCode && <div style={{ fontSize: "11px", color: "#6b7280" }}>TRK: {o.trackingCode}</div>}
                    </td>
                    <td>{o.user?.username}</td>
                    <td>{o.products.map((i) => `${i.name} (x${i.quantity})`).join(", ")}</td>
                    <td>
                      ${o.total}
                      <div style={{ fontSize: "11px", color: "#047857" }}>
                        Net: ${o.sellerNetAmount ?? o.total}
                      </div>
                    </td>
                    <td><span className="admin-badge active">{o.status}</span></td>
                    <td>
                      {o.status === "pending" && (
                        <button type="button" className="admin-action-btn" onClick={() => handleUpdateOrderStatus(o._id, "confirmed")}>
                          Confirm
                        </button>
                      )}
                      {["confirmed", "processing"].includes(o.status) && (
                        <button type="button" className="admin-action-btn" onClick={() => handleUpdateOrderStatus(o._id, "shipped")}>
                          Mark Shipped
                        </button>
                      )}
                      {o.status === "shipped" && (
                        <button type="button" className="admin-action-btn" onClick={() => handleUpdateOrderStatus(o._id, "delivered")}>
                          Mark Delivered
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "vouchers" && (
        <div className="fx-card">
          <h3>Shop Vouchers</h3>
          {isActive && (
            <form onSubmit={handleCreateVoucher} className="fx-inline-grid" style={{ marginBottom: "24px" }}>
              <input
                placeholder="Voucher Code (e.g. SHOP15)"
                value={voucherForm.code}
                onChange={(e) => setVoucherForm({ ...voucherForm, code: e.target.value.toUpperCase() })}
                required
              />
              <select
                value={voucherForm.discountType}
                onChange={(e) => setVoucherForm({ ...voucherForm, discountType: e.target.value })}
              >
                <option value={DISCOUNT_TYPE.PERCENT}>Percent (%)</option>
                <option value={DISCOUNT_TYPE.FIXED}>Fixed ($)</option>
              </select>
              <input
                type="number"
                min="1"
                placeholder="Value"
                value={voucherForm.discountValue}
                onChange={(e) => setVoucherForm({ ...voucherForm, discountValue: e.target.value })}
                required
              />
              <input
                type="number"
                min="0"
                placeholder="Min Order ($)"
                value={voucherForm.minOrderAmount}
                onChange={(e) => setVoucherForm({ ...voucherForm, minOrderAmount: e.target.value })}
              />
              <input
                placeholder="Description"
                value={voucherForm.description}
                onChange={(e) => setVoucherForm({ ...voucherForm, description: e.target.value })}
              />
              <button type="submit" className="fx-btn-primary" disabled={submitting}>
                Create Shop Voucher
              </button>
            </form>
          )}

          <div className="fx-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Min Order</th>
                  <th>Used</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {vouchers.map((v) => (
                  <tr key={v.id}>
                    <td><strong>{v.code}</strong></td>
                    <td>{v.discountType === "PERCENT" ? `${v.discountValue}%` : `$${v.discountValue}`}</td>
                    <td>${v.minOrderAmount || 0}</td>
                    <td>{v.usedCount} / {v.usageLimit ?? "∞"}</td>
                    <td><span className={`admin-badge ${v.isActive ? "active" : "inactive"}`}>{v.isActive ? "Active" : "Inactive"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerDashboard;
