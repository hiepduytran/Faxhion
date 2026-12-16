export const ROLES = Object.freeze({
  CUSTOMER: "CUSTOMER",
  SELLER: "SELLER",
  ADMIN: "ADMIN",
});

export const SHOP_STATUS = Object.freeze({
  PENDING: "PENDING",
  ACTIVE: "ACTIVE",
  SUSPENDED: "SUSPENDED",
});

export const COUPON_SCOPE = Object.freeze({
  PLATFORM: "PLATFORM",
  SHOP: "SHOP",
  FREESHIP: "FREESHIP",
});

export const ORDER_STATUS = Object.freeze({
  PENDING: "pending",
  CONFIRMED: "confirmed",
  PROCESSING: "processing",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  REFUNDED: "refunded",
});

export const PAYMENT_METHOD = Object.freeze({
  COD: "COD",
  PAYPAL: "PAYPAL",
  VNPAY: "VNPAY",
  MOMO: "MOMO",
  VIETQR: "VIETQR",
});

export const PAYMENT_STATUS = Object.freeze({
  UNPAID: "unpaid",
  PAID: "paid",
  REFUNDED: "refunded",
});

export const SHIPPING_CARRIER = Object.freeze({
  STANDARD: "STANDARD",
  EXPRESS: "EXPRESS",
});

export const RETURN_STATUS = Object.freeze({
  REQUESTED: "REQUESTED",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  COMPLETED: "COMPLETED",
});

export const DISCOUNT_TYPE = Object.freeze({
  PERCENT: "PERCENT",
  FIXED: "FIXED",
});

export const PRODUCT_CATEGORIES = Object.freeze({
  MEN: "men",
  WOMEN: "women",
  KID: "kid",
});

export const PRODUCT_SIZES = Object.freeze(["S", "M", "L", "XL", "XXL"]);
export const PRODUCT_COLORS = Object.freeze(["Default", "Black", "White", "Navy", "Beige"]);
