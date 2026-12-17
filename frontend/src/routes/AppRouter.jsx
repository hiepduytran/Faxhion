import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ShopLayout from "@/layouts/ShopLayout";
import AdminLayout from "@/layouts/AdminLayout";
import Loading from "@/components/common/Loading/Loading";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { ROLES } from "@/constants/enums";

// Storefront banners
import men_banner from "@/assets/shop/banner_mens.png";
import women_banner from "@/assets/shop/banner_women.png";
import kid_banner from "@/assets/shop/banner_kids.png";

// Lazy-loaded Storefront pages
const Shop = lazy(() => import("@/pages/shop/Shop"));
const ShopCategory = lazy(() => import("@/pages/shop/ShopCategory"));
const Product = lazy(() => import("@/pages/shop/Product"));
const Cart = lazy(() => import("@/pages/shop/Cart"));
const LoginSignup = lazy(() => import("@/pages/shop/LoginSignup"));
const Checkout = lazy(() => import("@/pages/shop/Checkout"));
const OrderList = lazy(() => import("@/pages/shop/OrderList"));
const OrderDetail = lazy(() => import("@/components/shop/OrderDetail/OrderDetail"));
const UpdateInformation = lazy(() => import("@/pages/shop/UpdateInformation"));
const Wishlist = lazy(() => import("@/pages/shop/Wishlist"));
const ShopStorefront = lazy(() => import("@/pages/shop/ShopStorefront"));
const ChatPage = lazy(() => import("@/pages/shop/ChatPage"));
const SellerDashboard = lazy(() => import("@/pages/shop/SellerDashboard"));
const SearchResults = lazy(() => import("@/components/shop/SearchResults/SearchResults"));

// Lazy-loaded Admin Portal pages
const AdminDashboard = lazy(() => import("@/pages/admin/AdminDashboard/AdminDashboard"));
const AddProduct = lazy(() => import("@/pages/admin/AddProduct/AddProduct"));
const ListProduct = lazy(() => import("@/pages/admin/ListProduct/ListProduct"));
const ShopManagement = lazy(() => import("@/pages/admin/ShopManagement/ShopManagement"));
const FlashSaleManagement = lazy(() =>
  import("@/pages/admin/FlashSaleManagement/FlashSaleManagement")
);
const CategoryManagement = lazy(() =>
  import("@/pages/admin/CategoryManagement/CategoryManagement")
);
const CouponManagement = lazy(() =>
  import("@/pages/admin/CouponManagement/CouponManagement")
);
const OrderManagement = lazy(() =>
  import("@/pages/admin/OrderManagement/OrderManagement")
);
const ReviewManagement = lazy(() =>
  import("@/pages/admin/ReviewManagement/ReviewManagement")
);
const UserManagement = lazy(() =>
  import("@/pages/admin/UserManagement/UserManagement")
);
const SiteSettings = lazy(() =>
  import("@/pages/admin/SiteSettings/SiteSettings")
);
const AuditLogs = lazy(() =>
  import("@/pages/admin/AuditLogs/AuditLogs")
);
const NotFoundPage = lazy(() => import("@/pages/common/NotFoundPage"));

export function AppRouter() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        {/* Storefront Routes */}
        <Route element={<ShopLayout />}>
          <Route path="/" element={<Shop />} />
          <Route
            path="/men"
            element={<ShopCategory banner={men_banner} category="men" />}
          />
          <Route
            path="/women"
            element={<ShopCategory banner={women_banner} category="women" />}
          />
          <Route
            path="/kids"
            element={<ShopCategory banner={kid_banner} category="kid" />}
          />
          <Route path="/product" element={<Product />}>
            <Route path=":productId" element={<Product />} />
          </Route>
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<LoginSignup />} />
          <Route path="/search_results" element={<SearchResults />} />
          <Route path="/shop/:slug" element={<ShopStorefront />} />

          <Route
            path="/chat"
            element={
              <ProtectedRoute>
                <ChatPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seller/dashboard"
            element={
              <ProtectedRoute>
                <SellerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/order_detail"
            element={
              <ProtectedRoute>
                <OrderList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/order_detail/:orderId"
            element={
              <ProtectedRoute>
                <OrderDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/update_information"
            element={
              <ProtectedRoute>
                <UpdateInformation />
              </ProtectedRoute>
            }
          />
          <Route
            path="/wishlist"
            element={
              <ProtectedRoute>
                <Wishlist />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Admin Portal Routes (lazy-loaded separately from storefront) */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole={ROLES.ADMIN}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="add_product" element={<AddProduct />} />
          <Route path="list_product" element={<ListProduct />} />
          <Route path="shops" element={<ShopManagement />} />
          <Route path="flash_sales" element={<FlashSaleManagement />} />
          <Route path="category_management" element={<CategoryManagement />} />
          <Route path="coupon_management" element={<CouponManagement />} />
          <Route path="order_management" element={<OrderManagement />} />
          <Route path="review_management" element={<ReviewManagement />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="settings" element={<SiteSettings />} />
          <Route path="audit_logs" element={<AuditLogs />} />
        </Route>

        {/* 404 Not Found */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export default AppRouter;
