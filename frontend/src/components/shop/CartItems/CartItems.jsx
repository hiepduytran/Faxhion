import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Checkbox, Button, Input, Tag, Divider, Empty } from "antd";
import {
  DeleteOutlined,
  ShopOutlined,
  ThunderboltOutlined,
  TagOutlined,
  ShoppingOutlined,
} from "@ant-design/icons";
import { useShop } from "@/hooks/useShop";
import { useI18n } from "@/hooks/useI18n";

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
  } = useShop();
  const { formatPrice } = useI18n();

  const [promoCode, setPromoCode] = useState("");
  const [applying, setApplying] = useState(false);

  const detailedItems = getCartDetailedItems();
  const selectedItems = getSelectedCartItems();
  const allSelected =
    detailedItems.length > 0 && selectedItems.length === detailedItems.length;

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
          : `Applied ${res.coupon.code}: -${formatPrice(res.discountAmount)}`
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
    <div className="lazada-container py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Shop-Grouped Cart Items */}
        <div className="lg:col-span-8 space-y-3">
          {/* Select All Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm px-4 py-3 flex items-center justify-between">
            <Checkbox checked={allSelected} onChange={toggleSelectAllCart}>
              <span className="font-semibold text-slate-800 dark:text-slate-100 uppercase text-xs tracking-wide">
                Select All ({selectedItems.length}/{detailedItems.length} items)
              </span>
            </Checkbox>
            <span className="text-xs text-slate-500">
              {shopGroups.length} Shop{shopGroups.length === 1 ? "" : "s"}
            </span>
          </div>

          {detailedItems.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 py-16">
              <Empty description="Your shopping cart is empty">
                <Link to="/">
                  <Button
                    type="primary"
                    icon={<ShoppingOutlined />}
                    className="bg-[#F57224] hover:bg-[#D85B12] border-0"
                  >
                    Continue Shopping
                  </Button>
                </Link>
              </Empty>
            </div>
          ) : (
            shopGroups.map((group) => (
              <div
                key={group.shopId}
                className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
              >
                <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 font-bold text-sm text-slate-800 dark:text-slate-100">
                  <ShopOutlined className="text-[#F57224]" />
                  <span>{group.shopName}</span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {group.items.map((entry) => (
                    <div
                      key={entry.key}
                      className="p-4 flex flex-wrap sm:flex-nowrap items-center gap-4"
                    >
                      <Checkbox
                        checked={entry.selected}
                        onChange={() => toggleSelectCartKey(entry.key)}
                      />

                      <Link
                        to={`/product/${entry.product.id}`}
                        className="w-20 h-20 rounded overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-50"
                      >
                        <img
                          src={entry.product.image}
                          alt={entry.product.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>

                      <div className="flex-1 min-w-[160px] space-y-1">
                        <Link
                          to={`/product/${entry.product.id}`}
                          className="font-semibold text-sm text-slate-900 dark:text-slate-100 hover:text-[#F57224] no-underline line-clamp-2"
                        >
                          {entry.product.name}
                        </Link>
                        <div className="text-xs text-slate-500">
                          Color: <strong className="text-slate-700 dark:text-slate-300">{entry.color}</strong> · Size:{" "}
                          <strong className="text-slate-700 dark:text-slate-300">{entry.size}</strong>
                        </div>
                        {entry.isFlashSale && (
                          <Tag
                            color="#F57224"
                            icon={<ThunderboltOutlined />}
                            className="border-0 text-[11px]"
                          >
                            Flash Sale ({formatPrice(entry.unitPrice)} vs{" "}
                            {formatPrice(entry.originalPrice)})
                          </Tag>
                        )}
                      </div>

                      <div className="text-right sm:w-28 shrink-0">
                        <div className="text-base font-bold text-[#F57224]">
                          {formatPrice(entry.unitPrice)}
                        </div>
                        <div className="text-xs text-slate-500">
                          Qty: ×{entry.quantity}
                        </div>
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                          Total:{" "}
                          {formatPrice(
                            Math.round(entry.unitPrice * entry.quantity * 100) /
                              100
                          )}
                        </div>
                      </div>

                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleRemoveFromCart(entry.key)}
                        title="Remove item"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right: Lazada Sticky Order Summary */}
        <aside className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm p-5 space-y-4 lg:sticky lg:top-24">
          <h2 className="m-0 text-base font-bold text-slate-900 dark:text-slate-100">
            Order Summary
          </h2>

          {/* Voucher Input */}
          <div className="space-y-2">
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <TagOutlined className="text-[#F57224]" />
              Stack Platform/Shop &amp; Freeship vouchers (e.g. WELCOME10 + FREESHIP)
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Enter Voucher Code"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                onPressEnter={handleApplyPromo}
              />
              <Button
                type="primary"
                loading={applying}
                disabled={selectedItems.length === 0}
                onClick={handleApplyPromo}
                className="bg-[#2ABBE8] hover:bg-[#1BA5D1] border-0 font-semibold"
              >
                APPLY
              </Button>
            </div>
          </div>

          <Divider className="my-2" />

          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Subtotal ({selectedItems.length} items)</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {formatPrice(subtotal)}
              </span>
            </div>

            {discount > 0 && (
              <div className="flex justify-between items-center text-emerald-600">
                <span className="flex items-center gap-1.5">
                  <Tag color="green" closable onClose={removeCoupon} className="m-0">
                    {appliedCoupon?.code}
                  </Tag>
                </span>
                <span className="font-semibold">-{formatPrice(discount)}</span>
              </div>
            )}

            {appliedFreeship && (
              <div className="flex justify-between items-center text-emerald-600">
                <Tag color="cyan" closable onClose={removeFreeship} className="m-0">
                  {appliedFreeship.code}
                </Tag>
                <span className="font-semibold">Free Shipping</span>
              </div>
            )}
          </div>

          <Divider className="my-2" />

          <div className="flex justify-between items-baseline">
            <span className="font-bold text-slate-800 dark:text-slate-100">
              Total
            </span>
            <span className="text-2xl font-extrabold text-[#F57224]">
              {formatPrice(finalTotal)}
            </span>
          </div>

          <Link to="/checkout" className="block">
            <Button
              type="primary"
              block
              size="large"
              disabled={selectedItems.length === 0}
              className="h-12 font-bold bg-[#F57224] hover:bg-[#D85B12] border-0"
            >
              PROCEED TO CHECKOUT ({selectedItems.length})
            </Button>
          </Link>
        </aside>
      </div>
    </div>
  );
};

export default CartItems;
