import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import "../CategoryManagement/CategoryManagement.css";
import { couponsApi } from "@/lib/api/coupons.api";
import { DISCOUNT_TYPE } from "@/constants/enums";

const defaultForm = {
  code: "",
  description: "",
  discountType: DISCOUNT_TYPE.PERCENT,
  discountValue: 10,
  minOrderAmount: 0,
  maxDiscountAmount: "",
  usageLimit: "",
  expiresAt: "",
};

const CouponManagement = () => {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);

  const loadCoupons = async () => {
    try {
      const list = await couponsApi.listAllAdmin();
      setCoupons(list);
    } catch (error) {
      toast.error(error.message || "Failed to load coupons");
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await couponsApi.create({
        code: form.code,
        description: form.description,
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount) || 0,
        maxDiscountAmount: form.maxDiscountAmount === "" ? null : Number(form.maxDiscountAmount),
        usageLimit: form.usageLimit === "" ? null : Number(form.usageLimit),
        expiresAt: form.expiresAt === "" ? null : form.expiresAt,
      });
      toast.success("Coupon created successfully");
      setForm(defaultForm);
      await loadCoupons();
    } catch (error) {
      toast.error(error.message || "Failed to create coupon");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (coupon) => {
    try {
      await couponsApi.update(coupon.id, { isActive: !coupon.isActive });
      toast.success("Coupon updated");
      await loadCoupons();
    } catch (error) {
      toast.error(error.message || "Failed to update coupon");
    }
  };

  const handleDelete = async (id) => {
    try {
      await couponsApi.remove(id);
      toast.success("Coupon deleted");
      await loadCoupons();
    } catch (error) {
      toast.error(error.message || "Failed to delete coupon");
    }
  };

  return (
    <div className="admin-panel-card">
      <h1>Coupon &amp; Promo Code Management</h1>
      <form className="admin-inline-form" onSubmit={handleCreate}>
        <label>
          Code
          <input
            type="text"
            placeholder="e.g. SUMMER15"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            required
          />
        </label>
        <label>
          Type
          <select
            value={form.discountType}
            onChange={(e) => setForm({ ...form, discountType: e.target.value })}
          >
            <option value={DISCOUNT_TYPE.PERCENT}>Percent (%)</option>
            <option value={DISCOUNT_TYPE.FIXED}>Fixed ($)</option>
          </select>
        </label>
        <label>
          Value
          <input
            type="number"
            min="1"
            value={form.discountValue}
            onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
            required
          />
        </label>
        <label>
          Min Order ($)
          <input
            type="number"
            min="0"
            value={form.minOrderAmount}
            onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
          />
        </label>
        <label>
          Max Discount ($)
          <input
            type="number"
            min="1"
            placeholder="Optional"
            value={form.maxDiscountAmount}
            onChange={(e) => setForm({ ...form, maxDiscountAmount: e.target.value })}
          />
        </label>
        <label>
          Usage Limit
          <input
            type="number"
            min="1"
            placeholder="Unlimited"
            value={form.usageLimit}
            onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
          />
        </label>
        <label>
          Expires At
          <input
            type="date"
            value={form.expiresAt}
            onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
          />
        </label>
        <label>
          Description
          <input
            type="text"
            placeholder="Short note"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>
        <button className="admin-primary-btn" type="submit" disabled={submitting}>
          {submitting ? "Adding..." : "Add Coupon"}
        </button>
      </form>

      <table className="admin-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Discount</th>
            <th>Min Order</th>
            <th>Usage</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {coupons.map((c) => (
            <tr key={c.id}>
              <td>
                <strong>{c.code}</strong>
                {c.description && <div style={{ fontSize: "12px", color: "#6b7280" }}>{c.description}</div>}
              </td>
              <td>
                {c.discountType === DISCOUNT_TYPE.PERCENT
                  ? `${c.discountValue}%${c.maxDiscountAmount ? ` (max $${c.maxDiscountAmount})` : ""}`
                  : `$${c.discountValue}`}
              </td>
              <td>${c.minOrderAmount || 0}</td>
              <td>
                {c.usedCount} / {c.usageLimit ?? "∞"}
              </td>
              <td>
                <span className={`admin-badge ${c.isActive ? "active" : "inactive"}`}>
                  {c.isActive ? "Active" : "Inactive"}
                </span>
              </td>
              <td>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => handleToggleActive(c)}
                >
                  {c.isActive ? "Deactivate" : "Activate"}
                </button>
                <button
                  type="button"
                  className="admin-action-btn danger"
                  onClick={() => handleDelete(c.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CouponManagement;
