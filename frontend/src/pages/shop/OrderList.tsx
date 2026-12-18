import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Tag, Empty, Button, Spin } from "antd";
import {
  ShoppingOutlined,
  RightOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import { ordersApi } from "@/lib/api/orders.api";
import { useI18n } from "@/hooks/useI18n";

const STATUS_COLOR = {
  pending: "gold",
  confirmed: "blue",
  shipping: "cyan",
  delivered: "green",
  completed: "green",
  cancelled: "red",
  refunded: "purple",
};

const OrderList = () => {
  const { formatPrice } = useI18n();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ordersApi
      .listMyOrders()
      .then((list) => setOrders(list || []))
      .catch((error) => console.error("Error fetching orders:", error))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="lazada-container py-6 space-y-4">
      <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm px-5 py-4 flex items-center justify-between">
        <h1 className="m-0 text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <ShoppingOutlined className="text-[#F57224]" />
          My Orders ({orders.length})
        </h1>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spin size="large" />
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 py-16">
          <Empty description="You have not placed any orders yet">
            <Link to="/">
              <Button type="primary">Start Shopping</Button>
            </Link>
          </Empty>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order._id || order.id}
              to={`/order_detail/${order._id || order.id}`}
              className="block no-underline"
            >
              <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 hover:border-[#F57224] shadow-sm transition-all p-4 md:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      Order #{order.orderCode || order._id}
                    </span>
                    <Tag
                      color={STATUS_COLOR[order.status] || "default"}
                      className="uppercase font-semibold m-0"
                    >
                      {order.status}
                    </Tag>
                    {order.paymentMethod && (
                      <Tag className="m-0">{order.paymentMethod}</Tag>
                    )}
                  </div>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <ClockCircleOutlined />
                    {order.date
                      ? new Date(order.date).toLocaleString()
                      : ""}
                  </span>
                </div>

                <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm text-slate-600 dark:text-slate-300">
                    {(order.products || []).length} item(s)
                    {order.trackingCode ? ` · Tracking: ${order.trackingCode}` : ""}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-xs text-slate-500 mr-1.5">Total:</span>
                      <span className="text-lg font-extrabold text-[#F57224]">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                    <RightOutlined className="text-slate-400" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderList;
