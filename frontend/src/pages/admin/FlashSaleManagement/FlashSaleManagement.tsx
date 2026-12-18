import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Card, Input, InputNumber, Select, Button, Table, Tag, Space } from "antd";
import { ThunderboltOutlined } from "@ant-design/icons";
import { flashSalesApi } from "@/lib/api/flash-sales.api";
import { useShop } from "@/hooks/useShop";

const FlashSaleManagement = () => {
  const { all_product } = useShop();
  const [sales, setSales] = useState([]);
  const [title, setTitle] = useState("Weekend Mega Flash Sale");
  const [hours, setHours] = useState(24);
  const [productId, setProductId] = useState(all_product[0]?.id || 1);
  const [salePrice, setSalePrice] = useState(29);
  const [stockLimit, setStockLimit] = useState(20);

  const loadSales = async () => {
    try {
      const list = await flashSalesApi.listAdmin();
      setSales(list || []);
    } catch (error) {
      toast.error(error.message || "Failed to load flash sales");
    }
  };

  useEffect(() => {
    loadSales();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const startsAt = new Date();
    const endsAt = new Date(Date.now() + Number(hours) * 3600 * 1000);
    try {
      await flashSalesApi.create({
        title,
        startsAt,
        endsAt,
        items: [
          {
            productId: Number(productId),
            salePrice: Number(salePrice),
            stockLimit: Number(stockLimit),
            maxPerUser: 2,
          },
        ],
      });
      toast.success("Flash sale created!");
      await loadSales();
    } catch (error) {
      toast.error(error.message || "Failed to create flash sale");
    }
  };

  const handleToggle = async (sale) => {
    await flashSalesApi.toggle(sale.id, !sale.isActive);
    toast.success("Flash sale updated");
    await loadSales();
  };

  const handleDelete = async (id) => {
    await flashSalesApi.remove(id);
    toast.success("Flash sale deleted");
    await loadSales();
  };

  return (
    <div className="space-y-5">
      <Card title="Launch Flash Sale Campaign" size="small" className="shadow-sm">
        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        >
          <div className="lg:col-span-2">
            <div className="text-xs font-semibold text-slate-500 mb-1">Campaign Title</div>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 mb-1">Hours</div>
            <InputNumber className="w-full" min={1} value={hours} onChange={(v) => setHours(v ?? 24)} />
          </div>
          <div className="lg:col-span-2">
            <div className="text-xs font-semibold text-slate-500 mb-1">Featured Product</div>
            <Select
              className="w-full"
              value={productId}
              onChange={setProductId}
              options={all_product.slice(0, 30).map((p) => ({
                value: p.id,
                label: `#${p.id} ${p.name} ($${p.new_price})`,
              }))}
            />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 mb-1">Flash Price ($)</div>
            <InputNumber className="w-full" min={1} value={salePrice} onChange={(v) => setSalePrice(v ?? 10)} />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 mb-1">Slot Limit</div>
            <InputNumber className="w-full" min={1} value={stockLimit} onChange={(v) => setStockLimit(v ?? 20)} />
          </div>
          <Button
            type="primary"
            htmlType="submit"
            icon={<ThunderboltOutlined />}
            className="bg-[#F57224] hover:bg-[#D85B12] border-0 font-semibold"
          >
            Launch
          </Button>
        </form>
      </Card>

      <Card title={`Active & Scheduled Campaigns (${sales.length})`} className="shadow-sm">
        <Table
          rowKey="id"
          dataSource={sales}
          scroll={{ x: 640 }}
          columns={[
            { title: "Title", dataIndex: "title", render: (t) => <strong>{t}</strong> },
            { title: "Items", render: (_, s) => `${s.items?.length || 0} products` },
            { title: "Ends At", dataIndex: "endsAt", render: (d) => new Date(d).toLocaleString() },
            {
              title: "Status",
              dataIndex: "isActive",
              render: (a) => <Tag color={a ? "green" : "default"}>{a ? "Active" : "Paused"}</Tag>,
            },
            {
              title: "Actions",
              render: (_, s) => (
                <Space>
                  <Button size="small" onClick={() => handleToggle(s)}>
                    {s.isActive ? "Pause" : "Activate"}
                  </Button>
                  <Button size="small" danger onClick={() => handleDelete(s.id)}>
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

export default FlashSaleManagement;
