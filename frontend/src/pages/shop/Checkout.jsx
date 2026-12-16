import { useState, useEffect, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import "./CSS/Checkout.css";
import Paypal from "@/components/shop/Paypal/Paypal";
import { ShopContext } from "@/context/ShopContext";
import { ordersApi } from "@/lib/api/orders.api";
import { usersApi } from "@/lib/api/users.api";
import {
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  SHIPPING_CARRIER,
} from "@/constants/enums";

const Checkout = () => {
  const navigate = useNavigate();
  const {
    user,
    appliedCoupon,
    appliedFreeship,
    getSelectedCartItems,
    getTotalCartAmount,
    getDiscountAmount,
    getFinalCartAmount,
    removePurchasedKeysFromCart,
  } = useContext(ShopContext);

  const selectedItems = getSelectedCartItems();
  const subtotal = getTotalCartAmount();
  const discount = getDiscountAmount();

  const shopGroups = useMemo(() => {
    const map = new Map();
    for (const item of selectedItems) {
      if (!map.has(item.shopId)) {
        map.set(item.shopId, {
          shopId: item.shopId,
          shopName: item.shopName,
          items: [],
          subtotal: 0,
        });
      }
      const g = map.get(item.shopId);
      g.items.push(item);
      g.subtotal += item.unitPrice * item.quantity;
    }
    return Array.from(map.values());
  }, [selectedItems]);

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber || "");
  const [address, setAddress] = useState(user.address || "");
  const [shippingCarrier, setShippingCarrier] = useState(SHIPPING_CARRIER.STANDARD);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHOD.PAYPAL);
  const [showPaypal, setShowPaypal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const rawShippingFee = shopGroups.reduce((sum, g) => {
    const fee =
      shippingCarrier === SHIPPING_CARRIER.EXPRESS
        ? 12
        : g.subtotal >= 100
          ? 0
          : 5;
    return sum + fee;
  }, 0);
  const shippingFee = appliedFreeship ? 0 : rawShippingFee;

  const amount = Math.max(
    0,
    Math.round((getFinalCartAmount() + shippingFee) * 100) / 100
  );

  useEffect(() => {
    usersApi
      .listAddresses()
      .then((list) => {
        setAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) {
          setSelectedAddressId(def.id);
          setPhoneNumber(def.phoneNumber);
          setAddress(
            [def.street, def.ward, def.district, def.city].filter(Boolean).join(", ")
          );
        }
      })
      .catch(() => {});
  }, []);

  const handleSelectSavedAddress = (id) => {
    setSelectedAddressId(id);
    const chosen = addresses.find((a) => a.id === id);
    if (chosen) {
      setPhoneNumber(chosen.phoneNumber);
      setAddress(
        [chosen.street, chosen.ward, chosen.district, chosen.city]
          .filter(Boolean)
          .join(", ")
      );
    }
  };

  const submitOrder = async (transactionId) => {
    if (selectedItems.length === 0) {
      toast.error("Please select at least one item in your cart");
      return;
    }

    const products = selectedItems.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
    }));
    const purchasedCartKeys = selectedItems.map((item) => item.key);

    setSubmitting(true);
    try {
      const res = await ordersApi.create({
        products,
        address,
        phoneNumber,
        shippingCarrier,
        paymentMethod,
        paymentStatus: transactionId
          ? PAYMENT_STATUS.PAID
          : PAYMENT_STATUS.UNPAID,
        paymentTransactionId: transactionId || undefined,
        couponCode: appliedCoupon?.code || undefined,
        freeshipCouponCode: appliedFreeship?.code || undefined,
        purchasedCartKeys,
      });
      removePurchasedKeysFromCart(purchasedCartKeys);
      toast.success(res.message || "Order placed successfully!");
      navigate("/order_detail");
    } catch (error) {
      toast.error(error.message || "Error placing order");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phoneNumber || !address) {
      toast.error("Please fill in phone number and address");
      return;
    }

    if (paymentMethod === PAYMENT_METHOD.PAYPAL) {
      setShowPaypal(true);
    } else {
      await submitOrder(null);
    }
  };

  return (
    <div className="checkout-container">
      <h2 className="checkout-title">Checkout</h2>

      {shopGroups.length > 1 && (
        <div
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            background: "#eef2ff",
            color: "#3730a3",
            marginBottom: "16px",
            fontSize: "13px",
            fontWeight: 500,
          }}
        >
          📦 Multi-Shop Checkout: Your items will automatically split into{" "}
          <strong>{shopGroups.length} separate shop sub-orders</strong>.
        </div>
      )}

      <div style={{ marginBottom: "16px" }}>
        {shopGroups.map((g) => (
          <div
            key={g.shopId}
            style={{
              padding: "10px 12px",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              marginBottom: "8px",
              fontSize: "13px",
            }}
          >
            <strong>🏪 {g.shopName}</strong> ({g.items.length} items — $
            {Math.round(g.subtotal * 100) / 100})
          </div>
        ))}
      </div>

      <form className="checkout-form" onSubmit={handleSubmit}>
        {addresses.length > 0 && (
          <div>
            <label htmlFor="savedAddress">Saved Address Book:</label>
            <select
              id="savedAddress"
              value={selectedAddressId}
              onChange={(e) => handleSelectSavedAddress(e.target.value)}
            >
              <option value="">-- Enter manually --</option>
              {addresses.map((a) => (
                <option key={a.id} value={a.id}>
                  [{a.label}] {a.recipientName} - {a.street}, {a.city}
                  {a.isDefault ? " (Default)" : ""}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label htmlFor="phoneNumber">Phone Number:</label>
          <input
            id="phoneNumber"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="address">Shipping Address:</label>
          <input
            id="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="shippingCarrier">Shipping Method:</label>
          <select
            id="shippingCarrier"
            value={shippingCarrier}
            onChange={(e) => setShippingCarrier(e.target.value)}
          >
            <option value={SHIPPING_CARRIER.STANDARD}>
              Standard Shipping ({appliedFreeship ? "FREE (Voucher)" : rawShippingFee === 0 ? "Free" : `$${rawShippingFee}`})
            </option>
            <option value={SHIPPING_CARRIER.EXPRESS}>
              Express Delivery ({appliedFreeship ? "FREE (Voucher)" : `$${12 * Math.max(1, shopGroups.length)}`})
            </option>
          </select>
        </div>

        <div>
          <label htmlFor="paymentMethod">Payment Method:</label>
          <select
            id="paymentMethod"
            value={paymentMethod}
            onChange={(e) => {
              setPaymentMethod(e.target.value);
              setShowPaypal(false);
            }}
          >
            <option value={PAYMENT_METHOD.PAYPAL}>PayPal</option>
            <option value={PAYMENT_METHOD.COD}>Cash on Delivery (COD)</option>
            <option value={PAYMENT_METHOD.VNPAY}>VNPay (IPN Webhook)</option>
            <option value={PAYMENT_METHOD.MOMO}>MoMo Wallet</option>
            <option value={PAYMENT_METHOD.VIETQR}>VietQR Bank Transfer</option>
          </select>
        </div>

        {(appliedCoupon || appliedFreeship) && (
          <div>
            <label>Applied Vouchers:</label>
            <input
              type="text"
              value={[
                appliedCoupon ? `${appliedCoupon.code} (-$${discount})` : null,
                appliedFreeship ? `${appliedFreeship.code} (Freeship)` : null,
              ]
                .filter(Boolean)
                .join(" + ")}
              readOnly
            />
          </div>
        )}

        <div>
          <label htmlFor="totalAmount">
            Total Amount (Subtotal ${subtotal} + Shipping ${shippingFee}):
          </label>
          <input type="number" id="totalAmount" value={amount} readOnly />
        </div>

        <button
          className="checkout-button"
          type="submit"
          disabled={submitting || selectedItems.length === 0}
        >
          {submitting
            ? "Placing Order..."
            : paymentMethod === PAYMENT_METHOD.PAYPAL
              ? "Proceed to PayPal"
              : `Confirm Order (${paymentMethod})`}
        </button>

        {showPaypal && paymentMethod === PAYMENT_METHOD.PAYPAL && (
          <Paypal amount={amount} handlePaymentSuccess={submitOrder} />
        )}
      </form>
    </div>
  );
};

export default Checkout;
