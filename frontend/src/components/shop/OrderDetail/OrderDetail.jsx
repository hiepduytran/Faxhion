import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Button,
  Tag,
  Timeline,
  Modal,
  Input,
  Alert,
  Divider,
  Empty,
} from "antd";
import {
  PrinterOutlined,
  CloseCircleOutlined,
  RollbackOutlined,
  ExclamationCircleOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";
import Loading from "@/components/common/Loading/Loading";
import { ordersApi } from "@/lib/api/orders.api";
import { uploadsApi } from "@/lib/api/uploads.api";
import { ORDER_STATUS } from "@/constants/enums";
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

const OrderDetail = () => {
  const { orderId } = useParams();
  const { formatPrice } = useI18n();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelReason, setCancelReason] = useState("");
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [returnReason, setReturnReason] = useState("");
  const [evidenceFile, setEvidenceFile] = useState(null);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [disputeReason, setDisputeReason] = useState("");
  const [showDisputeModal, setShowDisputeModal] = useState(false);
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
      setShowCancelModal(false);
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
      setShowReturnModal(false);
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
      setShowDisputeModal(false);
      toast.success("Dispute escalated to platform arbitrator");
    } catch (error) {
      toast.error(error.message || "Failed to open dispute");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;

  if (!order) {
    return (
      <div className="lazada-container py-16">
        <div className="bg-white dark:bg-slate-900 rounded-md p-12 border border-slate-200 dark:border-slate-800">
          <Empty description="Order not found" />
        </div>
      </div>
    );
  }

  const canCancel = order.status === ORDER_STATUS.PENDING;
  const canReturn =
    [ORDER_STATUS.DELIVERED, ORDER_STATUS.COMPLETED].includes(order.status) &&
    (!order.returnRequest || order.returnRequest.status === "REJECTED");

  return (
    <div className="lazada-container py-6 space-y-5">
      {/* Header Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/order_detail"
            className="no-print text-xs text-slate-500 hover:text-[#F57224] inline-flex items-center gap-1 no-underline"
          >
            <ArrowLeftOutlined /> Back to My Orders
          </Link>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="m-0 text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100">
              Order {order.orderCode || order._id}
            </h1>
            <Tag
              color={STATUS_COLOR[order.status] || "default"}
              className="uppercase font-bold"
            >
              {order.status}
            </Tag>
          </div>
          <div className="text-xs text-slate-500">
            Payment:{" "}
            <strong>
              {order.paymentMethod} ({order.paymentStatus})
            </strong>
            {order.trackingCode ? ` · Tracking: ${order.trackingCode}` : ""}
          </div>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <Button
            icon={<PrinterOutlined />}
            onClick={() => window.print()}
          >
            Print Invoice
          </Button>
          {order.returnRequest?.status === "REJECTED" &&
            order.disputeStatus !== "OPEN" && (
              <Button
                type="primary"
                icon={<ExclamationCircleOutlined />}
                onClick={() => setShowDisputeModal(true)}
                className="bg-violet-600 hover:bg-violet-700 border-0"
              >
                Escalate Dispute
              </Button>
            )}
          {canCancel && (
            <Button
              danger
              icon={<CloseCircleOutlined />}
              onClick={() => setShowCancelModal(true)}
            >
              Cancel Order
            </Button>
          )}
          {canReturn && (
            <Button
              type="primary"
              icon={<RollbackOutlined />}
              onClick={() => setShowReturnModal(true)}
              className="bg-amber-500 hover:bg-amber-600 border-0"
            >
              Request Return / Refund
            </Button>
          )}
        </div>
      </div>

      {order.returnRequest && (
        <Alert
          type={
            order.returnRequest.status === "APPROVED"
              ? "success"
              : order.returnRequest.status === "REJECTED"
              ? "error"
              : "warning"
          }
          showIcon
          message={`Return Request (${order.returnRequest.status})`}
          description={
            <div>
              <div>Reason: {order.returnRequest.reason}</div>
              {order.returnRequest.adminNote && (
                <div className="mt-1 font-medium">
                  Shop Note: {order.returnRequest.adminNote}
                </div>
              )}
            </div>
          }
        />
      )}

      {/* Items Card */}
      <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 font-bold text-sm text-slate-800 dark:text-slate-100">
          Order Items ({order.products?.length || 0})
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {(order.products || []).map((item, idx) => (
            <div
              key={item._id || idx}
              className="p-4 flex items-center gap-4"
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-16 h-16 rounded object-cover border border-slate-200 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  {item.name}
                </div>
                <div className="text-xs text-slate-500">
                  {item.color || "Default"} / {item.size || "M"} · Qty:{" "}
                  {item.quantity}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-xs text-slate-500">
                  {formatPrice(item.price)} × {item.quantity}
                </div>
                <div className="font-bold text-[#F57224]">
                  {formatPrice(item.price * item.quantity)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom: Timeline & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm p-5">
          <h3 className="m-0 mb-4 text-base font-bold text-slate-900 dark:text-slate-100">
            Order Tracking Timeline
          </h3>
          <Timeline
            items={(order.statusHistory || []).map((ev) => ({
              color: "#F57224",
              children: (
                <div>
                  <div className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                    {ev.status?.toUpperCase()}{" "}
                    <span className="font-normal text-slate-500">
                      — {ev.note}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400">
                    {new Date(ev.at).toLocaleString()}
                  </div>
                </div>
              ),
            }))}
          />
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm p-5 space-y-2.5 text-sm">
          <h3 className="m-0 mb-3 text-base font-bold text-slate-900 dark:text-slate-100">
            Payment Summary
          </h3>
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal ?? order.total)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>Discount ({order.couponCode})</span>
              <span>-{formatPrice(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <span>Shipping ({order.shippingCarrier || "STANDARD"})</span>
            <span>
              {order.shippingFee ? formatPrice(order.shippingFee) : "Free"}
            </span>
          </div>
          <Divider className="my-2" />
          <div className="flex justify-between items-baseline">
            <span className="font-bold text-slate-900 dark:text-slate-100">
              Total Paid
            </span>
            <span className="text-2xl font-extrabold text-[#F57224]">
              {formatPrice(order.total)}
            </span>
          </div>
        </div>
      </div>

      {/* Cancel Order Modal */}
      <Modal
        title="Cancel Order"
        open={showCancelModal}
        onCancel={() => setShowCancelModal(false)}
        onOk={handleCancelOrder}
        okText="Confirm Cancellation"
        okButtonProps={{ danger: true, loading: submitting }}
      >
        <Input.TextArea
          rows={3}
          placeholder="Please enter your reason for cancelling..."
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
        />
      </Modal>

      {/* Return / Refund Modal */}
      <Modal
        title="Request Return / Refund"
        open={showReturnModal}
        onCancel={() => setShowReturnModal(false)}
        onOk={handleReturnRequest}
        okText="Submit Request"
        okButtonProps={{ loading: submitting }}
      >
        <div className="space-y-3">
          <Input.TextArea
            rows={3}
            placeholder="Describe why you want to return this order..."
            value={returnReason}
            onChange={(e) => setReturnReason(e.target.value)}
          />
          <div>
            <div className="text-xs text-slate-500 mb-1">
              Evidence photo (optional):
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)}
            />
          </div>
        </div>
      </Modal>

      {/* Dispute Modal */}
      <Modal
        title="Escalate Dispute to Faxhion Platform"
        open={showDisputeModal}
        onCancel={() => setShowDisputeModal(false)}
        onOk={handleOpenDispute}
        okText="Submit Dispute"
        okButtonProps={{ loading: submitting }}
      >
        <Input.TextArea
          rows={3}
          placeholder="Explain why you disagree with the shop's decision..."
          value={disputeReason}
          onChange={(e) => setDisputeReason(e.target.value)}
        />
      </Modal>
    </div>
  );
};

export default OrderDetail;
