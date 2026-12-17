import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Card, Table, Select, Button, Tag, Space } from "antd";
import { DeleteOutlined, SaveOutlined } from "@ant-design/icons";
import { ordersApi } from "@/lib/api/orders.api";

const STATUS_OPTIONS = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "completed",
  "cancelled",
  "refunded",
].map((s) => ({ value: s, label: s.toUpperCase() }));

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draftStatus, setDraftStatus] = useState({});

  const fetchAllOrders = async () => {
    setLoading(true);
    try {
      const list = await ordersApi.listAllAdmin();
      setOrders(list || []);
    } catch (error) {
      toast.error(error.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, fallbackStatus) => {
    const status = draftStatus[orderId] ?? fallbackStatus;
    try {
      await ordersApi.updateStatus(orderId, status);
      toast.success("Order status updated successfully");
      await fetchAllOrders();
    } catch (error) {
      toast.error(error.message || "Failed to update order status");
    }
  };

  const handleResolveReturn = async (orderId, status) => {
    try {
      await ordersApi.resolveReturn(orderId, {
        status,
        adminNote: `Return ${status.toLowerCase()} by admin`,
      });
      toast.success(`Return marked as ${status}`);
      await fetchAllOrders();
    } catch (error) {
      toast.error(error.message || "Failed to update return request");
    }
  };

  const removeOrder = async (orderId) => {
    try {
      await ordersApi.remove(orderId);
      setOrders((prev) => prev.filter((order) => order._id !== orderId));
      toast.success("Order removed successfully");
    } catch (error) {
      toast.error(error.message || "Failed to remove order");
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, []);

  const columns = [
    {
      title: "Order Code",
      render: (_, o) => (
        <div>
          <strong>{o.orderCode || o._id}</strong>
          <div className="text-xs text-slate-400">{o.user?.username}</div>
        </div>
      ),
    },
    {
      title: "Items",
      render: (_, o) => (
        <div className="text-xs space-y-0.5 max-w-[200px]">
          {(o.products || []).map((p, idx) => (
            <div key={idx} className="truncate">
              • {p.name} (×{p.quantity || 1})
            </div>
          ))}
        </div>
      ),
    },
    {
      title: "Total / Payment",
      render: (_, o) => (
        <div>
          <strong className="text-[#F57224]">${o.total}</strong>
          <div className="text-xs text-slate-500">
            {o.paymentMethod || "VIETQR"} ({o.paymentStatus || "unpaid"})
          </div>
        </div>
      ),
    },
    {
      title: "Shipping Info",
      render: (_, o) => (
        <div className="text-xs max-w-[200px]">
          <div className="truncate">{o.address}</div>
          <div className="text-slate-500">{o.phoneNumber}</div>
        </div>
      ),
    },
    {
      title: "Status & RMA",
      render: (_, o) => {
        const currentValue = draftStatus[o._id] ?? o.status;
        return (
          <div className="space-y-2">
            <Space size="small">
              <Select
                size="small"
                style={{ width: 135 }}
                value={currentValue}
                options={STATUS_OPTIONS}
                onChange={(val) =>
                  setDraftStatus((prev) => ({ ...prev, [o._id]: val }))
                }
              />
              <Button
                size="small"
                type="primary"
                icon={<SaveOutlined />}
                onClick={() => handleUpdateStatus(o._id, o.status)}
              />
            </Space>
            {o.returnRequest && (
              <div className="p-2 rounded bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs space-y-1">
                <div>
                  <Tag color="gold" className="m-0 mr-1">
                    RMA: {o.returnRequest.status}
                  </Tag>
                  {o.returnRequest.reason}
                </div>
                {o.returnRequest.status === "REQUESTED" && (
                  <Space size="small">
                    <Button
                      size="small"
                      type="primary"
                      onClick={() => handleResolveReturn(o._id, "COMPLETED")}
                    >
                      Refund
                    </Button>
                    <Button
                      size="small"
                      danger
                      onClick={() => handleResolveReturn(o._id, "REJECTED")}
                    >
                      Reject
                    </Button>
                  </Space>
                )}
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: "Delete",
      render: (_, o) => (
        <Button
          size="small"
          danger
          icon={<DeleteOutlined />}
          onClick={() => removeOrder(o._id)}
        />
      ),
    },
  ];

  return (
    <Card title={`Order Management (${orders.length})`} className="shadow-sm">
      <Table
        rowKey={(r) => r._id || r.id}
        loading={loading}
        columns={columns}
        dataSource={orders}
        scroll={{ x: 860 }}
        pagination={{ pageSize: 10 }}
      />
    </Card>
  );
};

export default OrderManagement;
