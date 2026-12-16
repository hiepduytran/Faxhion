# Frontend Rules (React JS + Vite 5)

## 1. Unified Storefront, Seller Center & Admin Portal Structure
- `src/layouts/`: `ShopLayout` (Navbar + Footer) and `AdminLayout` (AdminNavbar + AdminSidebar).
- `src/routes/`: `AppRouter` and `ProtectedRoute` (auth + `ROLES.ADMIN` guard).
- `src/lib/api/`: Centralized Axios `apiClient` (Bearer token + auto `/auth/refresh` retry) and domain API modules:
  `auth.api.js`, `users.api.js`, `products.api.js`, `categories.api.js`, `coupons.api.js`, `cart.api.js`, `orders.api.js`, `reviews.api.js`, `uploads.api.js`, `shops.api.js`, `flash-sales.api.js`, `chat.api.js`, `notifications.api.js`, `analytics.api.js`.
- `src/context/`: `AuthContext` (session, login/signup/logout, `isAdmin`), `SocketContext` (Socket.io connection + realtime notifications), `ShopContext` (products, categories, active Flash Sales, variant-aware cart, select-to-checkout, wishlist, multi-layer vouchers).
- `src/styles/enterprise-ui.css`: Unified design tokens (`--fx-*`) and Tablet/Mobile responsive breakpoints.

## 2. Path Aliases & Env
- Always use the `@/` alias configured in `vite.config.js` instead of deep relative paths (`../../../`).
- Configure API base URL via `VITE_API_URL` and bank transfer QR details via `VITE_BANK_ID`, `VITE_BANK_ACCOUNT`, `VITE_BANK_ACCOUNT_NAME`.
- Validate frontend forms with `react-hook-form` + `zod` (`@hookform/resolvers/zod`).
