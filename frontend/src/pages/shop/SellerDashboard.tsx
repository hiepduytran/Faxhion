import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Tabs,
  Card,
  Statistic,
  Table,
  Button,
  Input,
  InputNumber,
  Select,
  Tag,
  Spin,
  Alert,
} from "antd";
import {
  ShopOutlined,
  DollarOutlined,
  ShoppingOutlined,
  TagOutlined,
  AppstoreOutlined,
  PlusOutlined,
  DeleteOutlined,
  ExportOutlined,
} from "@ant-design/icons";
import { shopsApi } from "@/lib/api/shops.api";
import { productsApi } from "@/lib/api/products.api";
import { uploadsApi } from "@/lib/api/uploads.api";
import { ordersApi } from "@/lib/api/orders.api";
import { couponsApi } from "@/lib/api/coupons.api";
import { useShop } from "@/hooks/useShop";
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
  const { categories, refreshProducts } = useShop();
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
      setVouchers(myVouchers || []);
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
        usageLimit: voucherForm.usageLimit
          ? Number(voucherForm.usageLimit)
          : null,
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

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spin size="large" tip="Loading Seller Center..." />
      </div>
    );
  }

  if (!data?.shop) {
    return (
      <div className="lazada-container py-10">
        <Card className="max-w-lg mx-auto shadow-sm">
          <div className="text-center mb-5">
            <ShopOutlined className="text-4xl text-[#F57224] mb-2" />
            <h1 className="m-0 text-xl font-bold">Open Your Shop on Faxhion</h1>
            <p className="text-sm text-slate-500 mt-1">
              Become a Marketplace Seller and reach thousands of shoppers.
              Platform commission: 10%.
            </p>
          </div>
          <form onSubmit={handleRegister} className="space-y-3">
            <Input
              size="large"
              placeholder="Shop Name (e.g. Urban Streetwear)"
              value={regForm.name}
              onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
              required
            />
            <Input.TextArea
              rows={3}
              placeholder="Shop Description"
              value={regForm.description}
              onChange={(e) =>
                setRegForm({ ...regForm, description: e.target.value })
              }
            />
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              className="bg-[#F57224] hover:bg-[#D85B12] border-0 font-bold"
            >
              Submit Shop Application
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  const { shop, products = [], orders = [], payouts = [] } = data;
  const isActive = shop.status === "ACTIVE";

  const productColumns = [
    {
      title: "Product",
      dataIndex: "name",
      render: (name, r) => (
        <div className="flex items-center gap-3">
          <img
            src={r.image}
            alt={name}
            className="w-10 h-10 rounded object-cover border border-slate-200"
          />
          <span className="font-medium">{name}</span>
        </div>
      ),
    },
    {
      title: "Category",
      dataIndex: "category",
      render: (c) => <Tag className="capitalize">{c}</Tag>,
    },
    {
      title: "Price",
      dataIndex: "new_price",
      render: (v) => <strong className="text-[#F57224]">${v}</strong>,
    },
    { title: "Stock", dataIndex: "stock" },
    { title: "Sold", dataIndex: "soldCount", render: (v) => v || 0 },
    {
      title: "Action",
      render: (_, r) => (
        <Button
          size="small"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleDeleteProduct(r.id)}
        >
          Remove
        </Button>
      ),
    },
  ];

  const orderColumns = [
    {
      title: "Order Code",
      render: (_, o) => (
        <div>
          <strong>{o.orderCode || o._id}</strong>
          {o.trackingCode && (
            <div className="text-xs text-slate-400">TRK: {o.trackingCode}</div>
          )}
        </div>
      ),
    },
    { title: "Customer", render: (_, o) => o.user?.username || "—" },
    {
      title: "Items",
      render: (_, o) =>
        (o.products || []).map((i) => `${i.name} (x${i.quantity})`).join(", "),
    },
    {
      title: "Total / Net",
      render: (_, o) => (
        <div>
          <strong>${o.total}</strong>
          <div className="text-xs text-emerald-600">
            Net: ${o.sellerNetAmount ?? o.total}
          </div>
        </div>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (s) => <Tag color="blue" className="uppercase">{s}</Tag>,
    },
    {
      title: "Action",
      render: (_, o) => (
        <div className="flex gap-1.5">
          {o.status === "pending" && (
            <Button
              size="small"
              type="primary"
              onClick={() => handleUpdateOrderStatus(o._id, "confirmed")}
            >
              Confirm
            </Button>
          )}
          {["confirmed", "processing"].includes(o.status) && (
            <Button
              size="small"
              type="primary"
              onClick={() => handleUpdateOrderStatus(o._id, "shipped")}
            >
              Mark Shipped
            </Button>
          )}
          {o.status === "shipped" && (
            <Button
              size="small"
              type="primary"
              onClick={() => handleUpdateOrderStatus(o._id, "delivered")}
            >
              Mark Delivered
            </Button>
          )}
        </div>
      ),
    },
  ];

  const voucherColumns = [
    { title: "Code", dataIndex: "code", render: (c) => <Tag color="orange" className="font-bold">{c}</Tag> },
    {
      title: "Discount",
      render: (_, v) =>
        v.discountType === "PERCENT" ? `${v.discountValue}%` : `$${v.discountValue}`,
    },
    { title: "Min Order", dataIndex: "minOrderAmount", render: (v) => `$${v || 0}` },
    { title: "Used", render: (_, v) => `${v.usedCount} / ${v.usageLimit ?? "∞"}` },
    {
      title: "Status",
      dataIndex: "isActive",
      render: (a) => <Tag color={a ? "green" : "default"}>{a ? "Active" : "Inactive"}</Tag>,
    },
  ];

  const tabItems = [
    {
      key: "overview",
      label: (
        <span>
          <DollarOutlined className="mr-1.5" />
          Overview &amp; Wallet
        </span>
      ),
      children: (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card size="small">
              <Statistic
                title="Available Wallet Balance"
                value={shop.balance}
                precision={2}
                prefix="$"
                valueStyle={{ color: "#F57224", fontWeight: 700 }}
              />
            </Card>
            <Card size="small">
              <Statistic
                title="Total Earned"
                value={shop.totalEarned}
                precision={2}
                prefix="$"
                valueStyle={{ color: "#10b981", fontWeight: 700 }}
              />
            </Card>
            <Card size="small">
              <Statistic title="Products Listed" value={products.length} />
            </Card>
            <Card size="small">
              <Statistic title="Shop Orders" value={orders.length} />
            </Card>
          </div>

          {isActive && (
            <Card title="Request Wallet Payout" size="small">
              <form
                onSubmit={handleRequestPayout}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
              >
                <div className="md:col-span-3">
                  <InputNumber
                    className="w-full"
                    min={1}
                    step={0.01}
                    placeholder="Amount ($)"
                    value={payoutForm.amount ? Number(payoutForm.amount) : null}
                    onChange={(v) =>
                      setPayoutForm({
                        ...payoutForm,
                        amount: v === null ? "" : String(v),
                      })
                    }
                    required
                  />
                </div>
                <div className="md:col-span-6">
                  <Input
                    placeholder="Bank Name & Account Number"
                    value={payoutForm.bankInfo}
                    onChange={(e) =>
                      setPayoutForm({ ...payoutForm, bankInfo: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="md:col-span-3">
                  <Button
                    type="primary"
                    htmlType="submit"
                    block
                    className="bg-[#F57224] hover:bg-[#D85B12] border-0"
                  >
                    Withdraw Funds
                  </Button>
                </div>
              </form>

              {payouts.length > 0 && (
                <div className="mt-4 space-y-1.5 text-sm">
                  {payouts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-2 rounded bg-slate-50 dark:bg-slate-800"
                    >
                      <span>
                        <strong>${p.amount}</strong> → {p.bankInfo}
                      </span>
                      <Tag color={p.status === "PAID" ? "green" : "gold"}>
                        {p.status}
                      </Tag>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}
        </div>
      ),
    },
    {
      key: "products",
      label: (
        <span>
          <AppstoreOutlined className="mr-1.5" />
          My Products ({products.length})
        </span>
      ),
      children: (
        <div className="space-y-5">
          {!isActive ? (
            <Alert
              type="warning"
              showIcon
              message="Your shop must be approved (ACTIVE) before publishing products."
            />
          ) : (
            <Card title={`Publish New Product to ${shop.name}`} size="small">
              <form
                onSubmit={handleCreateProduct}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
              >
                <Input
                  placeholder="Product Name *"
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({ ...productForm, name: e.target.value })
                  }
                  required
                />
                <Select
                  value={productForm.category}
                  onChange={(val) =>
                    setProductForm({ ...productForm, category: val })
                  }
                  options={
                    categories.length > 0
                      ? categories.map((c) => ({ value: c.slug, label: c.name }))
                      : [
                          { value: "women", label: "Women" },
                          { value: "men", label: "Men" },
                          { value: "kid", label: "Kids" },
                        ]
                  }
                />
                <InputNumber
                  className="w-full"
                  placeholder="Original Price ($) *"
                  value={productForm.old_price || null}
                  onChange={(v) =>
                    setProductForm({ ...productForm, old_price: v ?? "" })
                  }
                  required
                />
                <InputNumber
                  className="w-full"
                  placeholder="Sale Price ($) *"
                  value={productForm.new_price || null}
                  onChange={(v) =>
                    setProductForm({ ...productForm, new_price: v ?? "" })
                  }
                  required
                />
                <InputNumber
                  className="w-full"
                  placeholder="Stock"
                  value={productForm.stock}
                  onChange={(v) =>
                    setProductForm({ ...productForm, stock: v ?? 50 })
                  }
                />
                <Input
                  placeholder="Short Description"
                  value={productForm.description}
                  onChange={(e) =>
                    setProductForm({ ...productForm, description: e.target.value })
                  }
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setProductImage(e.target.files?.[0] || null)}
                  className="text-xs self-center"
                  required
                />
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<PlusOutlined />}
                  loading={submitting}
                  className="bg-[#F57224] hover:bg-[#D85B12] border-0"
                >
                  Publish Product
                </Button>
              </form>
            </Card>
          )}

          <Table
            rowKey="id"
            columns={productColumns}
            dataSource={products}
            scroll={{ x: 640 }}
            pagination={{ pageSize: 8 }}
          />
        </div>
      ),
    },
    {
      key: "orders",
      label: (
        <span>
          <ShoppingOutlined className="mr-1.5" />
          Shop Orders ({orders.length})
        </span>
      ),
      children: (
        <Table
          rowKey={(r) => r._id || r.id}
          columns={orderColumns}
          dataSource={orders}
          scroll={{ x: 760 }}
          pagination={{ pageSize: 8 }}
        />
      ),
    },
    {
      key: "vouchers",
      label: (
        <span>
          <TagOutlined className="mr-1.5" />
          Shop Vouchers ({vouchers.length})
        </span>
      ),
      children: (
        <div className="space-y-5">
          {isActive && (
            <Card title="Create Shop Voucher" size="small">
              <form
                onSubmit={handleCreateVoucher}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
              >
                <Input
                  placeholder="Code (e.g. SHOP15)"
                  value={voucherForm.code}
                  onChange={(e) =>
                    setVoucherForm({
                      ...voucherForm,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                  required
                />
                <Select
                  value={voucherForm.discountType}
                  onChange={(v) =>
                    setVoucherForm({ ...voucherForm, discountType: v })
                  }
                  options={[
                    { value: DISCOUNT_TYPE.PERCENT, label: "Percent (%)" },
                    { value: DISCOUNT_TYPE.FIXED, label: "Fixed ($)" },
                  ]}
                />
                <InputNumber
                  className="w-full"
                  min={1}
                  placeholder="Value"
                  value={voucherForm.discountValue}
                  onChange={(v) =>
                    setVoucherForm({ ...voucherForm, discountValue: v ?? 10 })
                  }
                  required
                />
                <InputNumber
                  className="w-full"
                  min={0}
                  placeholder="Min Order ($)"
                  value={voucherForm.minOrderAmount}
                  onChange={(v) =>
                    setVoucherForm({ ...voucherForm, minOrderAmount: v ?? 0 })
                  }
                />
                <Input
                  placeholder="Description"
                  value={voucherForm.description}
                  onChange={(e) =>
                    setVoucherForm({ ...voucherForm, description: e.target.value })
                  }
                />
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={submitting}
                  className="bg-[#F57224] hover:bg-[#D85B12] border-0"
                >
                  Create
                </Button>
              </form>
            </Card>
          )}

          <Table
            rowKey="id"
            columns={voucherColumns}
            dataSource={vouchers}
            scroll={{ x: 560 }}
            pagination={{ pageSize: 8 }}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="lazada-container py-6 space-y-5">
      <div className="bg-gradient-to-r from-[#0F146D] to-[#1E28A0] rounded-md p-5 text-white flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="m-0 text-xl font-extrabold text-white">
              {shop.name} — Seller Center
            </h1>
            <Tag color={isActive ? "green" : "gold"} className="font-bold">
              {shop.status}
            </Tag>
          </div>
          <div className="text-xs text-white/80 mt-1">
            Platform Commission: {(shop.commissionRate * 100).toFixed(0)}%
          </div>
        </div>

        {isActive && (
          <Link to={`/shop/${shop.slug}`}>
            <Button
              icon={<ExportOutlined />}
              className="bg-white/10 text-white border-white/30 hover:bg-white/20"
            >
              View Public Storefront
            </Button>
          </Link>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm p-4 md:p-5">
        <Tabs defaultActiveKey="overview" items={tabItems} />
      </div>
    </div>
  );
};

export default SellerDashboard;
