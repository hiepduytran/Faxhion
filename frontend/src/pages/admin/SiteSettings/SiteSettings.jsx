import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import "../CategoryManagement/CategoryManagement.css";
import { settingsApi } from "@/lib/api/settings.api";

const SiteSettings = () => {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsApi
      .getPublic()
      .then((s) => setForm(s))
      .catch((err) => toast.error(err.message || "Failed to load settings"));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await settingsApi.updateAdmin({
        siteName: form.siteName,
        heroTitle: form.heroTitle,
        bankId: form.bankId,
        bankAccount: form.bankAccount,
        bankAccountName: form.bankAccountName,
        defaultShippingFee: Number(form.defaultShippingFee),
        freeShippingThreshold: Number(form.freeShippingThreshold),
        defaultCommissionRate: Number(form.defaultCommissionRate),
        defaultCurrency: form.defaultCurrency,
        exchangeRateVnd: Number(form.exchangeRateVnd),
        termsContent: form.termsContent,
        returnPolicyContent: form.returnPolicyContent,
      });
      setForm(res.settings);
      toast.success("Site settings saved!");
    } catch (error) {
      toast.error(error.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <div className="admin-panel-card">Loading settings...</div>;

  return (
    <div className="admin-panel-card">
      <h1>CMS Site Settings</h1>
      <form onSubmit={handleSave} className="fx-form-stack">
        <div className="admin-inline-form">
          <label>
            Brand / Site Name
            <input
              value={form.siteName || ""}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
            />
          </label>
          <label>
            Hero Title
            <input
              value={form.heroTitle || ""}
              onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            />
          </label>
          <label>
            Default Currency
            <select
              value={form.defaultCurrency || "USD"}
              onChange={(e) => setForm({ ...form, defaultCurrency: e.target.value })}
            >
              <option value="USD">USD ($)</option>
              <option value="VND">VND (₫)</option>
            </select>
          </label>
          <label>
            USD → VND Exchange Rate
            <input
              type="number"
              value={form.exchangeRateVnd || 25000}
              onChange={(e) => setForm({ ...form, exchangeRateVnd: e.target.value })}
            />
          </label>
          <label>
            VietQR Bank ID
            <input
              value={form.bankId || ""}
              onChange={(e) => setForm({ ...form, bankId: e.target.value })}
            />
          </label>
          <label>
            Bank Account Number
            <input
              value={form.bankAccount || ""}
              onChange={(e) => setForm({ ...form, bankAccount: e.target.value })}
            />
          </label>
          <label>
            Account Holder Name
            <input
              value={form.bankAccountName || ""}
              onChange={(e) => setForm({ ...form, bankAccountName: e.target.value })}
            />
          </label>
          <label>
            Default Shipping Fee ($)
            <input
              type="number"
              value={form.defaultShippingFee ?? 5}
              onChange={(e) => setForm({ ...form, defaultShippingFee: e.target.value })}
            />
          </label>
          <label>
            Free Shipping Threshold ($)
            <input
              type="number"
              value={form.freeShippingThreshold ?? 100}
              onChange={(e) => setForm({ ...form, freeShippingThreshold: e.target.value })}
            />
          </label>
          <label>
            Default Commission (0.1 = 10%)
            <input
              type="number"
              step="0.01"
              min="0"
              max="0.5"
              value={form.defaultCommissionRate ?? 0.1}
              onChange={(e) => setForm({ ...form, defaultCommissionRate: e.target.value })}
            />
          </label>
        </div>

        <label>
          Terms of Service
          <textarea
            rows={3}
            value={form.termsContent || ""}
            onChange={(e) => setForm({ ...form, termsContent: e.target.value })}
          />
        </label>
        <label>
          Return &amp; Refund Policy
          <textarea
            rows={3}
            value={form.returnPolicyContent || ""}
            onChange={(e) => setForm({ ...form, returnPolicyContent: e.target.value })}
          />
        </label>

        <div>
          <button type="submit" className="admin-primary-btn" disabled={saving}>
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SiteSettings;
