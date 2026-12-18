export const ROLES = {
  CUSTOMER: "CUSTOMER",
  SELLER: "SELLER",
  ADMIN: "ADMIN",
} as const;
export type Role = (typeof ROLES)[keyof typeof ROLES];

export const SHOP_STATUS = {
  PENDING: "PENDING",
  ACTIVE: "ACTIVE",
  SUSPENDED: "SUSPENDED",
} as const;

export const COUPON_SCOPE = {
  PLATFORM: "PLATFORM",
  SHOP: "SHOP",
  FREESHIP: "FREESHIP",
} as const;

export const ORDER_STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  PROCESSING: "processing",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  REFUNDED: "refunded",
} as const;

export const PAYMENT_METHOD = {
  COD: "COD",
  PAYPAL: "PAYPAL",
  VNPAY: "VNPAY",
  MOMO: "MOMO",
  VIETQR: "VIETQR",
} as const;

export const PAYMENT_STATUS = {
  UNPAID: "unpaid",
  PAID: "paid",
  REFUNDED: "refunded",
} as const;

export const SHIPPING_CARRIER = {
  STANDARD: "STANDARD",
  EXPRESS: "EXPRESS",
} as const;

export const RETURN_STATUS = {
  REQUESTED: "REQUESTED",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  COMPLETED: "COMPLETED",
} as const;

export const DISCOUNT_TYPE = {
  PERCENT: "PERCENT",
  FIXED: "FIXED",
} as const;

export const PRODUCT_CATEGORIES = {
  MEN: "men",
  WOMEN: "women",
  KID: "kid",
} as const;

export const PRODUCT_SIZES = ["S", "M", "L", "XL", "XXL"] as const;
export const PRODUCT_COLORS = ["Default", "Black", "White", "Navy", "Beige"] as const;
