import { useState, useContext, useMemo } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import "./CartItems.css";
import { ShopContext } from "@/context/ShopContext";
import remove_icon from "@/assets/shop/cart_cross_icon.png";

const CartItems = () => {
  const {
    appliedCoupon,
    appliedFreeship,
    handleRemoveFromCart,
    toggleSelectCartKey,
    toggleSelectAllCart,
    applyCoupon,
    removeCoupon,
    removeFreeship,
    getCartDetailedItems,
    getSelectedCartItems,
    getTotalCartAmount,
    getDiscountAmount,
    getFinalCartAmount,
  } = useContext(ShopContext);

  const [promoCode, setPromoCode] = useState("");
  const [applying, setApplying] = useState(false);

  const detailedItems = getCartDetailedItems();
  const selectedItems = getSelectedCartItems();
  const allSelected =
    detailedItems.length > 0 && selectedItems.length === detailedItems.length;

  // Group items by Shop (Lazada/Shopee Cart style)
  const shopGroups = useMemo(() => {
    const map = new Map();
    for (const item of detailedItems) {
      if (!map.has(item.shopId)) {
        map.set(item.shopId, {
          shopId: item.shopId,
          shopName: item.shopName,
          items: [],
        });
      }
      map.get(item.shopId).items.push(item);
    }
    return Array.from(map.values());
  }, [detailedItems]);

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) {
      toast.error("Please enter a promo code");
      return;
    }

    setApplying(true);
    try {
      const res = await applyCoupon(promoCode.trim());
      toast.success(
        res.coupon.scope === "FREESHIP"
          ? `Applied Freeship voucher: ${res.coupon.code}`
          : `Applied ${res.coupon.code}: -$${res.discountAmount}`
      );
      setPromoCode("");
    } catch (error) {
      toast.error(error.message || "Invalid promo code");
    } finally {
      setApplying(false);
    }
  };

  const subtotal = getTotalCartAmount();
  const discount = getDiscountAmount();
  const finalTotal = getFinalCartAmount();

  return (
    <div className="cartitems fx-cart-wrapper">
      <div className="fx-cart-select-bar">
        <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontWeight: 600 }}>
          <input
            type="checkbox"
            checked={allSelected}
            onChange={toggleSelectAllCart}
          />
          Select All ({selectedItems.length}/{detailedItems.length} selected)
        </label>
      </div>

      {detailedItems.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px 16px", color: "#6b7280" }}>
          Your cart is empty. <Link to="/">Continue shopping →</Link>
        </div>
      ) : (
        shopGroups.map((group) => (
          <div key={group.shopId} className="fx-cart-shop-card">
            <div className="fx-cart-shop-header">
              <span>🏪 {group.shopName}</span>
            </div>
            {group.items.map((entry) => (
              <div key={entry.key} className="fx-cart-row">
                <input
                  type="checkbox"
                  checked={entry.selected}
                  onChange={() => toggleSelectCartKey(entry.key)}
                />
                <img
                  className="cartitems-product-icon"
                  src={entry.product.image}
                  alt={entry.product.name}
                />
                <div className="fx-cart-info">
                  <div style={{ fontWeight: 600 }}>{entry.product.name}</div>
                  <div style={{ fontSize: "12px", color: "#6b7280" }}>
                    Color: {entry.color} | Size: {entry.size}
                  </div>
                  {entry.isFlashSale && (
                    <span className="fx-flash-pill">
                      ⚡ Flash Sale (${entry.unitPrice} vs ${entry.originalPrice})
                    </span>
                  )}
                </div>
                <div className="fx-cart-price">${entry.unitPrice}</div>
                <div className="fx-cart-qty">× {entry.quantity}</div>
                <div className="fx-cart-subtotal">
                  ${Math.round(entry.unitPrice * entry.quantity * 100) / 100}
                </div>
                <img
                  className="cartitems-remove-icon"
                  src={remove_icon}
                  onClick={() => handleRemoveFromCart(entry.key)}
                  alt="Remove"
                />
              </div>
            ))}
          </div>
        ))
      )}

      <div className="cartitems-down">
        <div className="cartitems-total">
          <h1>Selected Summary ({selectedItems.length} items)</h1>
          <div>
            <div className="cartitems-total-item">
              <p>Subtotal</p>
              <p>${subtotal}</p>
            </div>
            <hr />
            {discount > 0 && (
              <>
                <div className="cartitems-total-item">
                  <p>
                    Voucher ({appliedCoupon?.code}){" "}
                    <button type="button" className="fx-mini-btn" onClick={removeCoupon}>
                      Remove
                    </button>
                  </p>
                  <p style={{ color: "#16a34a" }}>-${discount}</p>
                </div>
                <hr />
              </>
            )}
            {appliedFreeship && (
              <>
                <div className="cartitems-total-item">
                  <p>
                    Freeship ({appliedFreeship.code}){" "}
                    <button type="button" className="fx-mini-btn" onClick={removeFreeship}>
                      Remove
                    </button>
                  </p>
                  <p style={{ color: "#16a34a" }}>Free Shipping</p>
                </div>
                <hr />
              </>
            )}
            <div className="cartitems-total-item">
              <p>Estimated Total</p>
              <p><strong>${finalTotal}</strong></p>
            </div>
          </div>
          <Link to="/checkout">
            <button disabled={selectedItems.length === 0}>
              CHECKOUT ({selectedItems.length})
            </button>
          </Link>
        </div>

        <div className="cartitems-promocode">
          <p>Stack Platform/Shop &amp; Freeship vouchers (e.g. WELCOME10 + FREESHIP)</p>
          <div className="cartitems-promobox">
            <input
              type="text"
              placeholder="Enter Promo / Freeship Code"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
            />
            <button
              type="button"
              onClick={handleApplyPromo}
              disabled={applying || selectedItems.length === 0}
            >
              {applying ? "..." : "Apply"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItems;
