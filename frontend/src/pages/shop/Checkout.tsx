import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Input,
  Select,
  Radio,
  Checkbox,
  Button,
  Alert,
  Tag,
  Divider,
} from "antd";
import {
  EnvironmentOutlined,
  ShopOutlined,
  CarOutlined,
  CreditCardOutlined,
  FileTextOutlined,
  QrcodeOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import { useShop } from "@/hooks/useShop";
import { useI18n } from "@/hooks/useI18n";
import { ordersApi } from "@/lib/api/orders.api";
import { usersApi } from "@/lib/api/users.api";
import { settingsApi } from "@/lib/api/settings.api";
import {
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  SHIPPING_CARRIER,
} from "@/constants/enums";

const DEFAULT_BANK_ID = import.meta.env.VITE_BANK_ID || "MB";
const DEFAULT_BANK_ACCOUNT = import.meta.env.VITE_BANK_ACCOUNT || "0865213404";
const DEFAULT_BANK_ACCOUNT_NAME =
  import.meta.env.VITE_BANK_ACCOUNT_NAME || "FAXHION MARKETPLACE";

const Checkout = () => {
  const navigate = useNavigate();
  const { formatPrice } = useI18n();
  const {
    user,
    appliedCoupon,
    appliedFreeship,
    getSelectedCartItems,
    getTotalCartAmount,
    getDiscountAmount,
    getFinalCartAmount,
    removePurchasedKeysFromCart,
  } = useShop();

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
  const [shippingCarrier, setShippingCarrier] = useState<string>(
    SHIPPING_CARRIER.STANDARD
  );
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_METHOD.VIETQR);
  const [transferRef] = useState(
    () => `FX${Date.now().toString().slice(-8)}`
  );
  const [idempotencyKey] = useState(
    () => `ord_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  );
  const [needVat, setNeedVat] = useState(false);
  const [vatInvoice, setVatInvoice] = useState({
    companyName: "",
    taxCode: "",
    companyAddress: "",
    email: user.email || "",
  });
  const [bankConfig, setBankConfig] = useState({
    bankId: DEFAULT_BANK_ID,
    bankAccount: DEFAULT_BANK_ACCOUNT,
    bankAccountName: DEFAULT_BANK_ACCOUNT_NAME,
    exchangeRateVnd: 25000,
  });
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

  const amountVnd = Math.round(amount * bankConfig.exchangeRateVnd);
  const vietQrUrl = `https://img.vietqr.io/image/${bankConfig.bankId}-${bankConfig.bankAccount}-compact2.png?amount=${amountVnd}&addInfo=${encodeURIComponent(
    transferRef
  )}&accountName=${encodeURIComponent(bankConfig.bankAccountName)}`;

  const isBankTransfer = paymentMethod === PAYMENT_METHOD.VIETQR;

  useEffect(() => {
    settingsApi
      .getPublic()
      .then((s) => {
        if (s) {
          setBankConfig({
            bankId: s.bankId || DEFAULT_BANK_ID,
            bankAccount: s.bankAccount || DEFAULT_BANK_ACCOUNT,
            bankAccountName: s.bankAccountName || DEFAULT_BANK_ACCOUNT_NAME,
            exchangeRateVnd: Number(s.exchangeRateVnd) || 25000,
          });
        }
      })
      .catch(() => {});

    usersApi
      .listAddresses()
      .then((list) => {
        setAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) {
          setSelectedAddressId(def.id);
          setPhoneNumber(def.phoneNumber);
          setAddress(
            [def.street, def.ward, def.district, def.city]
              .filter(Boolean)
              .join(", ")
          );
        }
      })
      .catch(() => {});
  }, []);

  const handleSelectSavedAddress = (id) => {
    setSelectedAddressId(id || "");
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phoneNumber || !address) {
      toast.error("Please fill in phone number and address");
      return;
    }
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
      const res = await ordersApi.create(
        {
          products,
          address,
          phoneNumber,
          shippingCarrier,
          paymentMethod,
          paymentStatus: PAYMENT_STATUS.UNPAID,
          couponCode: appliedCoupon?.code || undefined,
          freeshipCouponCode: appliedFreeship?.code || undefined,
          purchasedCartKeys,
          vatInvoice: needVat && vatInvoice.companyName ? vatInvoice : undefined,
        },
        idempotencyKey
      );
      removePurchasedKeysFromCart(purchasedCartKeys);
      toast.success(
        isBankTransfer
          ? `Order created (${transferRef}). Payment will be confirmed via bank webhook.`
          : res.message || "Order placed successfully!"
      );
      navigate("/order_detail");
    } catch (error) {
      toast.error(error.message || "Error placing order");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="lazada-container py-6">
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
      >
        {/* Left: Shipping, Packages, Payment */}
        <div className="lg:col-span-8 space-y-4">
          {shopGroups.length > 1 && (
            <Alert
              type="info"
              showIcon
              message="Multi-Shop Checkout"
              description={`Your order contains items from ${shopGroups.length} different shops and will automatically split into ${shopGroups.length} tracked sub-orders.`}
            />
          )}

          {/* Shipping Address Card */}
          <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm p-5 space-y-4">
            <h2 className="m-0 text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <EnvironmentOutlined className="text-[#F57224]" />
              Shipping Address
            </h2>

            {addresses.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1">
                  Choose from Saved Address Book
                </div>
                <Select
                  className="w-full"
                  size="large"
                  value={selectedAddressId || ""}
                  onChange={handleSelectSavedAddress}
                  options={[
                    { value: "", label: "-- Enter address manually --" },
                    ...addresses.map((a) => ({
                      value: a.id,
                      label: `[${a.label}] ${a.recipientName} — ${a.street}, ${a.city}${
                        a.isDefault ? " (Default)" : ""
                      }`,
                    })),
                  ]}
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1">
                  Phone Number *
                </div>
                <Input
                  size="large"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="0901234567"
                  required
                />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1">
                  Delivery Address *
                </div>
                <Input
                  size="large"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, Ward, District, City"
                  required
                />
              </div>
            </div>
          </div>

          {/* Shop Packages */}
          <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm p-5 space-y-3">
            <h2 className="m-0 text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <ShopOutlined className="text-[#F57224]" />
              Packages ({shopGroups.length})
            </h2>

            {shopGroups.map((g, idx) => (
              <div
                key={g.shopId}
                className="rounded border border-slate-200 dark:border-slate-700 overflow-hidden"
              >
                <div className="px-3.5 py-2 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs font-semibold">
                  <span>
                    Package {idx + 1}: {g.shopName}
                  </span>
                  <span className="text-[#F57224]">
                    {formatPrice(Math.round(g.subtotal * 100) / 100)}
                  </span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {g.items.map((item) => (
                    <div
                      key={item.key}
                      className="p-3 flex items-center gap-3 text-sm"
                    >
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-12 h-12 rounded object-cover border border-slate-200"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-slate-800 dark:text-slate-100 truncate">
                          {item.product.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {item.color} / {item.size} · Qty: {item.quantity}
                        </div>
                      </div>
                      <div className="font-semibold text-[#F57224]">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Shipping Carrier */}
            <div className="pt-2">
              <div className="text-xs font-bold uppercase text-slate-500 mb-2 flex items-center gap-1.5">
                <CarOutlined /> Shipping Option
              </div>
              <Radio.Group
                value={shippingCarrier}
                onChange={(e) => setShippingCarrier(e.target.value)}
                className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <Radio.Button
                  value={SHIPPING_CARRIER.STANDARD}
                  className="h-auto py-2.5 text-left rounded"
                >
                  <div className="font-semibold">Standard Delivery</div>
                  <div className="text-xs text-slate-500">
                    {appliedFreeship
                      ? "FREE (Freeship Voucher)"
                      : rawShippingFee === 0
                      ? "FREE"
                      : formatPrice(rawShippingFee)}
                  </div>
                </Radio.Button>
                <Radio.Button
                  value={SHIPPING_CARRIER.EXPRESS}
                  className="h-auto py-2.5 text-left rounded"
                >
                  <div className="font-semibold">Express Priority</div>
                  <div className="text-xs text-slate-500">
                    {appliedFreeship
                      ? "FREE (Freeship Voucher)"
                      : formatPrice(12 * Math.max(1, shopGroups.length))}
                  </div>
                </Radio.Button>
              </Radio.Group>
            </div>
          </div>

          {/* Payment Method + VietQR */}
          <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm p-5 space-y-4">
            <h2 className="m-0 text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <CreditCardOutlined className="text-[#F57224]" />
              Select Payment Method
            </h2>

            <Radio.Group
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              <Radio.Button value={PAYMENT_METHOD.VIETQR} className="h-auto py-3 rounded">
                <div className="font-semibold">Bank Transfer (VietQR)</div>
                <div className="text-xs text-slate-500">Scan QR code with any Vietnamese bank app</div>
              </Radio.Button>
              <Radio.Button value={PAYMENT_METHOD.COD} className="h-auto py-3 rounded">
                <div className="font-semibold">Cash on Delivery (COD)</div>
                <div className="text-xs text-slate-500">Pay cash when you receive your package</div>
              </Radio.Button>
            </Radio.Group>

            {isBankTransfer && amount > 0 && (
              <div className="p-4 rounded-md bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center gap-5">
                <img
                  src={vietQrUrl}
                  alt="VietQR Payment Code"
                  className="w-48 rounded-md border border-slate-200 bg-white p-1"
                />
                <div className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                  <div className="font-bold text-[#0F146D] dark:text-[#2ABBE8] flex items-center gap-1.5">
                    <QrcodeOutlined /> VietQR Transfer Instructions
                  </div>
                  <div>
                    Bank: <strong>{bankConfig.bankId}</strong> · Account:{" "}
                    <strong>{bankConfig.bankAccount}</strong>
                  </div>
                  <div>
                    Account Name: <strong>{bankConfig.bankAccountName}</strong>
                  </div>
                  <div>
                    Amount: <strong className="text-[#F57224]">{formatPrice(amount)}</strong>{" "}
                    <span className="text-xs text-slate-500">
                      (~{amountVnd.toLocaleString("vi-VN")} VND)
                    </span>
                  </div>
                  <div>
                    Transfer Note:{" "}
                    <Tag color="orange" className="font-bold">
                      {transferRef}
                    </Tag>
                  </div>
                </div>
              </div>
            )}

            <Divider className="my-2" />

            {/* VAT Invoice */}
            <div className="space-y-3">
              <Checkbox
                checked={needVat}
                onChange={(e) => setNeedVat(e.target.checked)}
              >
                <span className="font-semibold flex items-center gap-1.5">
                  <FileTextOutlined /> Request Company VAT e-Invoice
                </span>
              </Checkbox>

              {needVat && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <Input
                    placeholder="Company Name *"
                    value={vatInvoice.companyName}
                    onChange={(e) =>
                      setVatInvoice({ ...vatInvoice, companyName: e.target.value })
                    }
                    required
                  />
                  <Input
                    placeholder="Tax Code (MST) *"
                    value={vatInvoice.taxCode}
                    onChange={(e) =>
                      setVatInvoice({ ...vatInvoice, taxCode: e.target.value })
                    }
                    required
                  />
                  <Input
                    placeholder="Company Address *"
                    value={vatInvoice.companyAddress}
                    onChange={(e) =>
                      setVatInvoice({
                        ...vatInvoice,
                        companyAddress: e.target.value,
                      })
                    }
                    required
                  />
                  <Input
                    type="email"
                    placeholder="Email for e-Invoice *"
                    value={vatInvoice.email}
                    onChange={(e) =>
                      setVatInvoice({ ...vatInvoice, email: e.target.value })
                    }
                    required
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Sticky Checkout Summary */}
        <aside className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm p-5 space-y-4 lg:sticky lg:top-24">
          <h2 className="m-0 text-base font-bold text-slate-900 dark:text-slate-100">
            Order Summary
          </h2>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Items Total ({selectedItems.length})</span>
              <span className="font-medium">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Shipping Fee</span>
              <span className="font-medium">
                {shippingFee === 0 ? "FREE" : formatPrice(shippingFee)}
              </span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Voucher ({appliedCoupon?.code})</span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
            {appliedFreeship && (
              <div className="flex justify-between text-emerald-600">
                <span>Freeship ({appliedFreeship.code})</span>
                <span>Applied</span>
              </div>
            )}
          </div>

          <Divider className="my-2" />

          <div className="flex justify-between items-baseline">
            <span className="font-bold text-slate-900 dark:text-slate-100">
              Total Payment
            </span>
            <span className="text-2xl font-extrabold text-[#F57224]">
              {formatPrice(amount)}
            </span>
          </div>

          <Button
            type="primary"
            htmlType="submit"
            block
            size="large"
            loading={submitting}
            disabled={selectedItems.length === 0}
            className="h-12 font-bold bg-[#F57224] hover:bg-[#D85B12] border-0"
          >
            {isBankTransfer
              ? `PLACE ORDER (${paymentMethod})`
              : "PLACE COD ORDER"}
          </Button>

          <div className="text-xs text-slate-400 flex items-center justify-center gap-1.5">
            <SafetyCertificateOutlined className="text-emerald-500" />
            Protected by Faxhion Escrow &amp; Idempotent Checkout
          </div>
        </aside>
      </form>
    </div>
  );
};

export default Checkout;
