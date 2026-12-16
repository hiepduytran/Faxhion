import { Routes, Route, Navigate } from "react-router-dom";
import ShopLayout from "@/layouts/ShopLayout";
import AdminLayout from "@/layouts/AdminLayout";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { ROLES } from "@/constants/enums";

// Storefront pages & components
import Shop from "@/pages/shop/Shop";
import ShopCategory from "@/pages/shop/ShopCategory";
import Product from "@/pages/shop/Product";
import Cart from "@/pages/shop/Cart";
import LoginSignup from "@/pages/shop/LoginSignup";
import Checkout from "@/pages/shop/Checkout";
import OrderList from "@/pages/shop/OrderList";
import OrderDetail from "@/components/shop/OrderDetail/OrderDetail";
import UpdateInformation from "@/pages/shop/UpdateInformation";
import Wishlist from "@/pages/shop/Wishlist";
import ShopStorefront from "@/pages/shop/ShopStorefront";
import ChatPage from "@/pages/shop/ChatPage";
import SellerDashboard from "@/pages/shop/SellerDashboard";
import SearchResults from "@/components/shop/SearchResults/SearchResults";

// Storefront banners
import men_banner from "@/assets/shop/banner_mens.png";
import women_banner from "@/assets/shop/banner_women.png";
import kid_banner from "@/assets/shop/banner_kids.png";

// Admin pages
import AdminDashboard from "@/pages/admin/AdminDashboard/AdminDashboard";
import AddProduct from "@/pages/admin/AddProduct/AddProduct";
import ListProduct from "@/pages/admin/ListProduct/ListProduct";
import ShopManagement from "@/pages/admin/ShopManagement/ShopManagement";
import FlashSaleManagement from "@/pages/admin/FlashSaleManagement/FlashSaleManagement";
import CategoryManagement from "@/pages/admin/CategoryManagement/CategoryManagement";
import CouponManagement from "@/pages/admin/CouponManagement/CouponManagement";
import OrderManagement from "@/pages/admin/OrderManagement/OrderManagement";
import ReviewManagement from "@/pages/admin/ReviewManagement/ReviewManagement";

export function AppRouter() {
  return (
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

      {/* Admin Portal Routes (merged into single frontend app) */}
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
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRouter;
