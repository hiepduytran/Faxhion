import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Card, Input, InputNumber, Select, Button, Table, Tag, Space } from "antd";
import { PlusOutlined } from "@ant-design/icons";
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
      setCoupons(list || []);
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
        maxDiscountAmount:
          form.maxDiscountAmount === "" ? null : Number(form.maxDiscountAmount),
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
    <div className="space-y-5">
      <Card title="Create Promo Code / Voucher" size="small" className="shadow-sm">
        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <Input
            placeholder="Code (e.g. SUMMER15) *"
            value={form.code}
            onChange={(e) =>
              setForm({ ...form, code: e.target.value.toUpperCase() })
            }
            required
          />
          <Select
            value={form.discountType}
            onChange={(v) => setForm({ ...form, discountType: v })}
            options={[
              { value: DISCOUNT_TYPE.PERCENT, label: "Percent (%)" },
              { value: DISCOUNT_TYPE.FIXED, label: "Fixed ($)" },
            ]}
          />
          <InputNumber
            className="w-full"
            min={1}
            placeholder="Discount Value *"
            value={form.discountValue}
            onChange={(v) => setForm({ ...form, discountValue: v ?? 10 })}
          />
          <InputNumber
            className="w-full"
            min={0}
            placeholder="Min Order ($)"
            value={form.minOrderAmount}
            onChange={(v) => setForm({ ...form, minOrderAmount: v ?? 0 })}
          />
          <InputNumber
            className="w-full"
            min={1}
            placeholder="Max Discount ($)"
            value={form.maxDiscountAmount === "" ? null : Number(form.maxDiscountAmount)}
            onChange={(v) =>
              setForm({
                ...form,
                maxDiscountAmount: v === null ? "" : String(v),
              })
            }
          />
          <InputNumber
            className="w-full"
            min={1}
            placeholder="Usage Limit"
            value={form.usageLimit === "" ? null : Number(form.usageLimit)}
            onChange={(v) =>
              setForm({ ...form, usageLimit: v === null ? "" : String(v) })
            }
          />
          <Input
            type="date"
            value={form.expiresAt}
            onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
          />
          <Input
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <Button
            type="primary"
            htmlType="submit"
            loading={submitting}
            icon={<PlusOutlined />}
            className="bg-[#F57224] hover:bg-[#D85B12] border-0"
          >
            Add Coupon
          </Button>
        </form>
      </Card>

      <Card title={`Coupons (${coupons.length})`} className="shadow-sm">
        <Table
          rowKey="id"
          dataSource={coupons}
          scroll={{ x: 680 }}
          columns={[
            {
              title: "Code",
              render: (_, c) => (
                <div>
                  <Tag color="orange" className="font-bold">{c.code}</Tag>
                  {c.description && (
                    <div className="text-xs text-slate-400 mt-0.5">{c.description}</div>
                  )}
                </div>
              ),
            },
            {
              title: "Discount",
              render: (_, c) =>
                c.discountType === DISCOUNT_TYPE.PERCENT
                  ? `${c.discountValue}%${c.maxDiscountAmount ? ` (max $${c.maxDiscountAmount})` : ""}`
                  : `$${c.discountValue}`,
            },
            { title: "Min Order", dataIndex: "minOrderAmount", render: (v) => `$${v || 0}` },
            { title: "Usage", render: (_, c) => `${c.usedCount} / ${c.usageLimit ?? "∞"}` },
            {
              title: "Status",
              dataIndex: "isActive",
              render: (a) => <Tag color={a ? "green" : "default"}>{a ? "Active" : "Inactive"}</Tag>,
            },
            {
              title: "Actions",
              render: (_, c) => (
                <Space>
                  <Button size="small" onClick={() => handleToggleActive(c)}>
                    {c.isActive ? "Deactivate" : "Activate"}
                  </Button>
                  <Button size="small" danger onClick={() => handleDelete(c.id)}>
                    Delete
                  </Button>
                </Space>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default CouponManagement;
