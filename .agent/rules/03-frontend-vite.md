# Frontend Rules (React JS + Vite 5 + Ant Design 5 + Tailwind CSS + Redux Toolkit + TanStack Query)

## 1. Unified Storefront, Seller Center & Admin Portal Structure
- **UI System:** **Ant Design 5 (`antd` + `@ant-design/icons`)** + **Tailwind CSS v3** (`tailwind.config.js` with `corePlugins: { preflight: false }` and `darkMode: ["class", '[data-theme="dark"]']`) styled in Lazada's palette (`#0F146D` Navy, `#F57224` Orange, `#2ABBE8` Cyan, `#E91E63` LazMall Pink, `#EFF0F5` Light Canvas).
- `src/layouts/`: `ShopLayout` (Lazada Navbar + Footer) and `AdminLayout` (Ant Design `Layout` with collapsible `#0F146D` `Sider`, mobile `Drawer`, and `AdminNavbar`).
- `src/routes/`: `AppRouter` (all pages lazy-loaded via `React.lazy` + `<Suspense>`) and `ProtectedRoute` (auth + `ROLES.ADMIN` guard -> renders `ForbiddenPage` on role mismatch, `NotFoundPage` on `*`).
- `src/lib/api/`: Centralized Axios `apiClient` (Bearer token + auto `/auth/refresh` retry) and 16 domain API modules:
  `auth.api.js`, `users.api.js`, `products.api.js`, `categories.api.js`, `coupons.api.js`, `cart.api.js`, `orders.api.js`, `reviews.api.js`, `uploads.api.js`, `shops.api.js`, `flash-sales.api.js`, `chat.api.js`, `notifications.api.js`, `analytics.api.js`, `settings.api.js`, `audit-logs.api.js`.
- `src/store/`: Redux Toolkit store with 4 slices:
  - `authSlice` (session, login/signup/logout)
  - `cartSlice` (variant-aware cart, guest cart `localStorage` persistence + merge on login, select-to-checkout, wishlist, multi-layer vouchers)
  - `notificationSlice` (realtime Socket.io notifications & unread count)
  - `uiSlice` (`lang`: `vi`/`en`, `currency`: `USD`/`VND`, `theme`: `light`/`dark`)
- `src/lib/query/`: TanStack Query (`queryClient`, `queryKeys`, `useCatalogQueries`) for server state caching & invalidation.
- `src/providers/`: `AppProviders` (`Provider` + `QueryClientProvider` + `AppBootstrap` for auth/guest-cart-merge/theme/Socket.io initialization).
- `src/hooks/`: Ergonomic hooks (`useAuth`, `useShop`, `useNotifications`, `useI18n`).
- `src/components/common/`: `ErrorBoundary`, `ConfirmModal`, `SkeletonGrid`, `Loading`.
- `src/styles/enterprise-ui.css`: Unified design tokens (`--fx-*`), Dark Mode (`[data-theme="dark"]`), Skeleton shimmer, `@media print` invoice rules, and Tablet/Mobile responsive breakpoints.
- `public/manifest.webmanifest` + `public/sw.js`: PWA support registered in `main.jsx`.

## 2. Path Aliases, Validation & Env
- Always use the `@/` alias configured in `vite.config.js` instead of deep relative paths (`../../../`).
- Configure API base URL via `VITE_API_URL` and bank transfer QR details via `VITE_BANK_ID`, `VITE_BANK_ACCOUNT`, `VITE_BANK_ACCOUNT_NAME`.
- Validate frontend forms with `react-hook-form` + `zod` (`@hookform/resolvers/zod`).
