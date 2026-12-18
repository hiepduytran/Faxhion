import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Card, Input, InputNumber, Select, Button, Spin } from "antd";
import { SaveOutlined } from "@ant-design/icons";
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

  if (!form) {
    return (
      <div className="flex justify-center py-20">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Card title="CMS Site Settings" className="shadow-sm max-w-4xl">
      <form onSubmit={handleSave} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Brand / Site Name
            </label>
            <Input
              value={form.siteName || ""}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Hero Title
            </label>
            <Input
              value={form.heroTitle || ""}
              onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Default Currency
            </label>
            <Select
              className="w-full"
              value={form.defaultCurrency || "USD"}
              onChange={(v) => setForm({ ...form, defaultCurrency: v })}
              options={[
                { value: "USD", label: "USD ($)" },
                { value: "VND", label: "VND (₫)" },
              ]}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              USD → VND Exchange Rate
            </label>
            <InputNumber
              className="w-full"
              value={form.exchangeRateVnd || 25000}
              onChange={(v) => setForm({ ...form, exchangeRateVnd: v ?? 25000 })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              VietQR Bank ID
            </label>
            <Input
              value={form.bankId || ""}
              onChange={(e) => setForm({ ...form, bankId: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Bank Account Number
            </label>
            <Input
              value={form.bankAccount || ""}
              onChange={(e) =>
                setForm({ ...form, bankAccount: e.target.value })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Account Holder Name
            </label>
            <Input
              value={form.bankAccountName || ""}
              onChange={(e) =>
                setForm({ ...form, bankAccountName: e.target.value })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Default Shipping Fee ($)
            </label>
            <InputNumber
              className="w-full"
              value={form.defaultShippingFee ?? 5}
              onChange={(v) => setForm({ ...form, defaultShippingFee: v ?? 5 })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Free Shipping Threshold ($)
            </label>
            <InputNumber
              className="w-full"
              value={form.freeShippingThreshold ?? 100}
              onChange={(v) =>
                setForm({ ...form, freeShippingThreshold: v ?? 100 })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Default Commission (0.1 = 10%)
            </label>
            <InputNumber
              className="w-full"
              step={0.01}
              min={0}
              max={0.5}
              value={form.defaultCommissionRate ?? 0.1}
              onChange={(v) =>
                setForm({ ...form, defaultCommissionRate: v ?? 0.1 })
              }
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">
            Terms of Service
          </label>
          <Input.TextArea
            rows={3}
            value={form.termsContent || ""}
            onChange={(e) => setForm({ ...form, termsContent: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">
            Return &amp; Refund Policy
          </label>
          <Input.TextArea
            rows={3}
            value={form.returnPolicyContent || ""}
            onChange={(e) =>
              setForm({ ...form, returnPolicyContent: e.target.value })
            }
          />
        </div>

        <Button
          type="primary"
          htmlType="submit"
          size="large"
          loading={saving}
          icon={<SaveOutlined />}
          className="bg-[#F57224] hover:bg-[#D85B12] border-0 font-bold"
        >
          Save Settings
        </Button>
      </form>
    </Card>
  );
};

export default SiteSettings;
