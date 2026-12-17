import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import "./OrderDetail.css";
import Loading from "@/components/common/Loading/Loading";
import { ordersApi } from "@/lib/api/orders.api";
import { uploadsApi } from "@/lib/api/uploads.api";
import { ORDER_STATUS } from "@/constants/enums";

const OrderDetail = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelReason, setCancelReason] = useState("");
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [returnReason, setReturnReason] = useState("");
  const [evidenceFile, setEvidenceFile] = useState(null);
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [disputeReason, setDisputeReason] = useState("");
  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    try {
      const data = await ordersApi.getById(orderId);
      setOrder(data);
    } catch (error) {
      console.error("Error fetching order:", error);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleCancelOrder = async () => {
    if (cancelReason.trim().length < 3) {
      toast.error("Please enter a cancellation reason");
      return;
    }
    setSubmitting(true);
    try {
      const res = await ordersApi.cancelOrder(order._id, cancelReason.trim());
      setOrder(res.order);
      setShowCancelForm(false);
      toast.success("Order cancelled & inventory restored");
    } catch (error) {
      toast.error(error.message || "Failed to cancel order");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturnRequest = async () => {
    if (returnReason.trim().length < 5) {
      toast.error("Please describe the issue (min 5 characters)");
      return;
    }
    setSubmitting(true);
    try {
      const evidenceImages = [];
      if (evidenceFile) {
        const uploaded = await uploadsApi.uploadReviewImage(evidenceFile);
        if (uploaded.image_url) evidenceImages.push(uploaded.image_url);
      }
      const res = await ordersApi.requestReturn(order._id, {
        reason: returnReason.trim(),
        evidenceImages,
      });
      setOrder(res.order);
      setShowReturnForm(false);
      toast.success("Return/refund request submitted");
    } catch (error) {
      toast.error(error.message || "Failed to submit return request");
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDispute = async () => {
    if (disputeReason.trim().length < 5) {
      toast.error("Please explain the dispute (min 5 characters)");
      return;
    }
    setSubmitting(true);
    try {
      const res = await ordersApi.openDispute(order._id, disputeReason.trim());
      setOrder(res.order);
      setShowDisputeForm(false);
      toast.success("Dispute escalated to platform arbitrator");
    } catch (error) {
      toast.error(error.message || "Failed to open dispute");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (!order) {
    return <div className="orderdetail">Order not found.</div>;
  }

  const canCancel = order.status === ORDER_STATUS.PENDING;
  const canReturn =
    [ORDER_STATUS.DELIVERED, ORDER_STATUS.COMPLETED].includes(order.status) &&
    (!order.returnRequest || order.returnRequest.status === "REJECTED");

  return (
    <div className="orderdetail">
      <div style={{ marginBottom: "20px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h2>Order {order.orderCode || order._id}</h2>
          <p style={{ color: "#555", fontSize: "14px" }}>
            Status: <strong>{order.status.toUpperCase()}</strong> • Payment:{" "}
            <strong>
              {order.paymentMethod} ({order.paymentStatus})
            </strong>
            {order.trackingCode ? ` • Tracking: ${order.trackingCode}` : ""}
          </p>
        </div>
        <div className="no-print" style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => window.print()}
            style={{
              padding: "8px 14px",
              background: "#0f172a",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            🖨 Print Invoice
          </button>
          {order.returnRequest?.status === "REJECTED" && order.disputeStatus !== "OPEN" && (
            <button
              type="button"
              onClick={() => setShowDisputeForm(!showDisputeForm)}
              style={{
                padding: "8px 14px",
                background: "#7c3aed",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Escalate Dispute
            </button>
          )}
          {canCancel && (
            <button
              type="button"
              onClick={() => setShowCancelForm(!showCancelForm)}
              style={{
                padding: "8px 16px",
                background: "#ef4444",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Cancel Order
            </button>
          )}
          {canReturn && (
            <button
              type="button"
              onClick={() => setShowReturnForm(!showReturnForm)}
              style={{
                padding: "8px 16px",
                background: "#f59e0b",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Request Return / Refund
            </button>
          )}
        </div>
      </div>

      {showCancelForm && (
        <div style={{ padding: "16px", background: "#fef2f2", borderRadius: "8px", marginBottom: "20px" }}>
          <h4>Cancel Order</h4>
          <input
            type="text"
            placeholder="Reason for cancellation..."
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            style={{ width: "100%", padding: "8px", margin: "8px 0" }}
          />
          <button
            type="button"
            disabled={submitting}
            onClick={handleCancelOrder}
            style={{ padding: "8px 16px", background: "#dc2626", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" }}
          >
            {submitting ? "Cancelling..." : "Confirm Cancellation"}
          </button>
        </div>
      )}

      {showReturnForm && (
        <div style={{ padding: "16px", background: "#fffbeb", borderRadius: "8px", marginBottom: "20px" }}>
          <h4>Request Return / Refund</h4>
          <textarea
            placeholder="Describe why you want to return this order..."
            value={returnReason}
            onChange={(e) => setReturnReason(e.target.value)}
            style={{ width: "100%", padding: "8px", margin: "8px 0", minHeight: "70px" }}
          />
          <div style={{ marginBottom: "10px" }}>
            <label>Evidence photo (optional): </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setEvidenceFile(e.target.files[0] || null)}
            />
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={handleReturnRequest}
            style={{ padding: "8px 16px", background: "#d97706", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" }}
          >
            {submitting ? "Submitting..." : "Submit Return Request"}
          </button>
        </div>
      )}

      {showDisputeForm && (
        <div className="no-print" style={{ padding: "16px", background: "#f5f3ff", borderRadius: "8px", marginBottom: "20px" }}>
          <h4>Escalate Dispute to Faxhion Platform</h4>
          <textarea
            placeholder="Explain why you disagree with the shop's decision..."
            value={disputeReason}
            onChange={(e) => setDisputeReason(e.target.value)}
            style={{ width: "100%", padding: "8px", margin: "8px 0", minHeight: "60px" }}
          />
          <button
            type="button"
            disabled={submitting}
            onClick={handleOpenDispute}
            style={{ padding: "8px 16px", background: "#7c3aed", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" }}
          >
            Submit Dispute
          </button>
        </div>
      )}

      {order.returnRequest && (
        <div style={{ padding: "14px", background: "#f3f4f6", borderRadius: "8px", marginBottom: "20px" }}>
          <strong>Return Request ({order.returnRequest.status}):</strong>{" "}
          {order.returnRequest.reason}
          {order.returnRequest.adminNote && (
            <div style={{ marginTop: "6px", color: "#374151" }}>
              Shop note: {order.returnRequest.adminNote}
            </div>
          )}
        </div>
      )}

      <div className="orderdetail-format-main">
        <p>Products</p>
        <p>Title</p>
        <p>Price</p>
        <p>Quantity</p>
        <p>Total</p>
      </div>
      <hr />
      <div>
        {order.products.map((item, idx) => (
          <div key={item._id || idx}>
            <div className="orderdetail-format orderdetail-format-main">
              <img
                className="orderdetail-product-icon"
                src={item.image}
                alt={item.name}
              />
              <p>
                {item.name}
                <br />
                <small style={{ color: "#6b7280" }}>
                  {item.color || "Default"} / {item.size || "M"}
                </small>
              </p>
              <p>${item.price}</p>
              <button className="orderdetail-quantity">{item.quantity}</button>
              <p>${item.price * item.quantity}</p>
            </div>
            <hr />
          </div>
        ))}

        <div className="orderdetail-down">
          <div style={{ flex: 1, marginRight: "40px" }}>
            <h3>Order Tracking Timeline</h3>
            <ul style={{ listStyle: "none", padding: 0, marginTop: "12px" }}>
              {(order.statusHistory || []).map((ev, idx) => (
                <li
                  key={idx}
                  style={{
                    padding: "10px 12px",
                    borderLeft: "3px solid #6079ff",
                    marginBottom: "8px",
                    background: "#f9fafb",
                  }}
                >
                  <strong>{ev.status.toUpperCase()}</strong> — {ev.note}
                  <div style={{ fontSize: "12px", color: "#6b7280" }}>
                    {new Date(ev.at).toLocaleString()}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="orderdetail-total">
            <h1>Order Summary</h1>
            <div>
              <div className="orderdetail-total-item">
                <p>Subtotal</p>
                <p>${order.subtotal ?? order.total}</p>
              </div>
              <hr />
              {order.discountAmount > 0 && (
                <>
                  <div className="orderdetail-total-item">
                    <p>Discount ({order.couponCode})</p>
                    <p>-${order.discountAmount}</p>
                  </div>
                  <hr />
                </>
              )}
              <div className="orderdetail-total-item">
                <p>Shipping ({order.shippingCarrier || "STANDARD"})</p>
                <p>{order.shippingFee ? `$${order.shippingFee}` : "Free"}</p>
              </div>
              <hr />
              <div className="orderdetail-total-item">
                <p>Total</p>
                <p>${order.total}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
