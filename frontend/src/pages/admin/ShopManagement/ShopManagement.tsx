import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Card, Table, Tag, Button, Space } from "antd";
import { shopsApi } from "@/lib/api/shops.api";

const ShopManagement = () => {
  const [shops, setShops] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await shopsApi.listAdmin();
      setShops(res.shops || []);
      setPayouts(res.payouts || []);
    } catch (error) {
      toast.error(error.message || "Failed to load shops");
    } finally {
      setLoading(false);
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
    <div className="space-y-5">
      <Card title={`Registered Shops (${shops.length})`} className="shadow-sm">
        <Table
          rowKey="id"
          loading={loading}
          dataSource={shops}
          scroll={{ x: 700 }}
          columns={[
            {
              title: "Shop Name",
              render: (_, s) => (
                <div>
                  <strong>{s.name}</strong>{" "}
                  <span className="text-xs text-slate-400">(/{s.slug})</span>
                </div>
              ),
            },
            { title: "Owner", dataIndex: "ownerName" },
            {
              title: "Commission",
              dataIndex: "commissionRate",
              render: (r) => `${(r * 100).toFixed(0)}%`,
            },
            {
              title: "Wallet Balance",
              dataIndex: "balance",
              render: (b) => <strong className="text-[#F57224]">${(b || 0).toFixed(2)}</strong>,
            },
            {
              title: "Status",
              dataIndex: "status",
              render: (st) => (
                <Tag color={st === "ACTIVE" ? "green" : st === "PENDING" ? "gold" : "red"}>
                  {st}
                </Tag>
              ),
            },
            {
              title: "Actions",
              render: (_, s) => (
                <Space>
                  {s.status !== "ACTIVE" && (
                    <Button
                      size="small"
                      type="primary"
                      onClick={() => handleShopStatus(s.id, "ACTIVE")}
                    >
                      Approve
                    </Button>
                  )}
                  {s.status !== "SUSPENDED" && (
                    <Button
                      size="small"
                      danger
                      onClick={() => handleShopStatus(s.id, "SUSPENDED")}
                    >
                      Suspend
                    </Button>
                  )}
                </Space>
              ),
            },
          ]}
        />
      </Card>

      <Card title={`Seller Payout Requests (${payouts.length})`} className="shadow-sm">
        <Table
          rowKey="id"
          loading={loading}
          dataSource={payouts}
          scroll={{ x: 640 }}
          columns={[
            { title: "Shop", dataIndex: "shopName" },
            {
              title: "Amount",
              dataIndex: "amount",
              render: (a) => <strong className="text-[#F57224]">${a}</strong>,
            },
            { title: "Bank Info", dataIndex: "bankInfo" },
            {
              title: "Status",
              dataIndex: "status",
              render: (st) => (
                <Tag color={st === "PAID" ? "green" : st === "PENDING" ? "gold" : "red"}>
                  {st}
                </Tag>
              ),
            },
            {
              title: "Actions",
              render: (_, p) =>
                p.status === "PENDING" ? (
                  <Space>
                    <Button
                      size="small"
                      type="primary"
                      onClick={() => handlePayout(p.id, "PAID")}
                    >
                      Mark Paid
                    </Button>
                    <Button
                      size="small"
                      danger
                      onClick={() => handlePayout(p.id, "REJECTED")}
                    >
                      Reject
                    </Button>
                  </Space>
                ) : null,
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default ShopManagement;
