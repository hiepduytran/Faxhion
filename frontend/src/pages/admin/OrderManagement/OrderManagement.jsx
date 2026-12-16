import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import "./OrderManagement.css";
import cross_icon from "@/assets/admin/cross_icon.png";
import { ordersApi } from "@/lib/api/orders.api";

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [draftStatus, setDraftStatus] = useState({});
  const [editId, setEditId] = useState(null);

  const fetchAllOrders = async () => {
    try {
      const list = await ordersApi.listAllAdmin();
      setOrders(list);
    } catch (error) {
      toast.error(error.message || "Failed to load orders");
    }
  };

  const handleUpdateStatus = async (orderId) => {
    const status = draftStatus[orderId];
    if (!status) {
      setEditId(null);
      return;
    }

    try {
      await ordersApi.updateStatus(orderId, status);
      toast.success("Order status updated successfully");
      setEditId(null);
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

  return (
    <div className="order-management">
      <h1>Order Management</h1>
      <div className="ordermanagement-format-main">
        <p>ID</p>
        <p>Username</p>
        <p>Product</p>
        <p>Total Price</p>
        <p>Address</p>
        <p>Phone Number</p>
        <p>Status</p>
        <p>Remove</p>
      </div>
      <div className="ordermanagement-allproducts">
        <hr />
        {orders.map((order) => {
          const currentValue = draftStatus[order._id] ?? order.status;
          return (
            <div key={order._id}>
              <div className="ordermanagement-format-main ordermanagement-format">
                <p>{order.orderCode || order._id}</p>
                <p>{order.user?.username}</p>
                <ul>
                  {order.products.map((product, idx) => (
                    <li key={idx}>{product.name}</li>
                  ))}
                </ul>
                <p>
                  ${order.total} ({order.paymentMethod || "PAYPAL"} /{" "}
                  {order.paymentStatus || "unpaid"})
                </p>
                <p>{order.address}</p>
                <p>{order.phoneNumber}</p>
                <p>
                  <select
                    name="status"
                    value={currentValue}
                    onChange={(e) =>
                      setDraftStatus((prev) => ({
                        ...prev,
                        [order._id]: e.target.value,
                      }))
                    }
                    disabled={editId !== order._id}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="refunded">Refunded</option>
                  </select>
                  <button
                    onClick={() => {
                      setEditId(order._id);
                      setDraftStatus((prev) => ({
                        ...prev,
                        [order._id]: order.status,
                      }));
                    }}
                  >
                    Edit
                  </button>
                  <button onClick={() => handleUpdateStatus(order._id)}>
                    Update
                  </button>
                  {order.returnRequest && (
                    <div style={{ marginTop: "6px", fontSize: "11px" }}>
                      <strong>RMA ({order.returnRequest.status}):</strong>{" "}
                      {order.returnRequest.reason}
                      {order.returnRequest.status === "REQUESTED" && (
                        <div style={{ display: "flex", gap: "4px", marginTop: "4px" }}>
                          <button
                            type="button"
                            onClick={() => handleResolveReturn(order._id, "COMPLETED")}
                          >
                            Refund
                          </button>
                          <button
                            type="button"
                            onClick={() => handleResolveReturn(order._id, "REJECTED")}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </p>
                <img
                  className="ordermanagement-remove-icon"
                  src={cross_icon}
                  onClick={() => removeOrder(order._id)}
                  alt="Remove"
                />
              </div>
              <hr />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderManagement;
