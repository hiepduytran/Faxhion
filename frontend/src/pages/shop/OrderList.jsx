import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./CSS/OrderList.css";
import { ordersApi } from "@/lib/api/orders.api";

const OrderList = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    ordersApi
      .listMyOrders()
      .then((list) => setOrders(list))
      .catch((error) => console.error("Error fetching orders:", error));
  }, []);

  return (
    <div className="order-list-container">
      <h1 className="order-list-title">Order List</h1>
      <ul className="order-list">
        {orders.map((order) => (
          <li key={order._id} className="order-item">
            <Link to={`/order_detail/${order._id}`} className="order-link">
              <div className="order-info">
                <h2>Order ID: {order._id}</h2>
                <div className="order-details">
                  <p>
                    <span>Total: {order.total},</span>
                    <span> status: {order.status},</span>
                  </p>
                  <p className="order-date">{order.date}</p>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default OrderList;
