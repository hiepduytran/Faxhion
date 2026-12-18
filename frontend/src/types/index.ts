export interface User {
  id?: string;
  _id?: string;
  username?: string;
  email?: string;
  role?: string;
  phoneNumber?: string;
  address?: string;
  avatar_url?: string;
  isActive?: boolean;
  totalOrdersCount?: number;
  cancelCount?: number;
  anonymizedAt?: string | null;
}

export interface ShippingAddress {
  id: string;
  label: string;
  recipientName: string;
  phoneNumber: string;
  street: string;
  ward?: string;
  district?: string;
  city: string;
  isDefault?: boolean;
}

export interface ProductVariant {
  sku?: string;
  color: string;
  size: string;
  stock: number;
  price?: number;
}

export interface ShopSummary {
  id: string;
  name: string;
  slug: string;
  description?: string;
  ownerName?: string;
  status?: string;
  balance?: number;
  totalEarned?: number;
  commissionRate?: number;
}

export interface Product {
  id: number;
  name: string;
  image: string;
  images?: string[];
  category: string;
  new_price: number;
  old_price: number;
  stock?: number;
  description?: string;
  sizes?: string[];
  variants?: ProductVariant[];
  avgRating?: number;
  averageRating?: number;
  soldCount?: number;
  shopId?: string;
  shop?: ShopSummary;
  date?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface Coupon {
  id?: string;
  code: string;
  description?: string;
  scope?: string;
  discountType: string;
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number | null;
  usageLimit?: number | null;
  usedCount?: number;
  isActive?: boolean;
  expiresAt?: string | null;
}

export interface CartDetailedItem {
  key: string;
  productId: number;
  product: Product;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  originalPrice: number;
  isFlashSale: boolean;
  selected: boolean;
  shopId: string;
  shopName: string;
}

export interface NotificationItem {
  id: string;
  _id?: string;
  title: string;
  message: string;
  type?: string;
  link?: string;
  isRead: boolean;
  createdAt?: string;
}

export interface ReviewItem {
  _id: string;
  id?: string;
  productId: number;
  rating: number;
  comment: string;
  images?: string[];
  approved?: boolean;
  adminReply?: string;
  user?: { username?: string };
}

export interface OrderProductItem {
  _id?: string;
  productId: number;
  name: string;
  image?: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
}

export interface Order {
  _id: string;
  id?: string;
  orderCode?: string;
  parentOrderCode?: string;
  status: string;
  paymentMethod?: string;
  paymentStatus?: string;
  shippingCarrier?: string;
  shippingFee?: number;
  subtotal?: number;
  discountAmount?: number;
  couponCode?: string;
  total: number;
  sellerNetAmount?: number;
  address?: string;
  phoneNumber?: string;
  trackingCode?: string;
  disputeStatus?: string;
  date?: string;
  products: OrderProductItem[];
  user?: { username?: string; email?: string };
  returnRequest?: {
    status: string;
    reason: string;
    adminNote?: string;
  } | null;
  statusHistory?: Array<{
    status: string;
    note?: string;
    at: string;
  }>;
}
