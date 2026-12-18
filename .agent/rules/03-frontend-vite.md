# Frontend Rules (TypeScript + React 18 + Vite 5 + Ant Design 5 + Tailwind CSS + Redux Toolkit + TanStack Query)

## 1. Unified Storefront, Seller Center & Admin Portal Structure (100% TypeScript)
- **UI System:** **Ant Design 5 (`antd` + `@ant-design/icons`)** + **Tailwind CSS v3** (`tailwind.config.js` with `content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"]`, `corePlugins: { preflight: false }`, and `darkMode: ["class", '[data-theme="dark"]']`) styled in Lazada's palette (`#0F146D` Navy, `#F57224` Orange, `#2ABBE8` Cyan, `#E91E63` LazMall Pink, `#EFF0F5` Light Canvas).
- `src/types/`: Shared domain TypeScript interfaces (`index.ts`) and Vite env declarations (`vite-env.d.ts`).
- `src/layouts/`: `ShopLayout.tsx` (Lazada Navbar + Footer) and `AdminLayout.tsx` (Ant Design `Layout` with collapsible `#0F146D` `Sider`, mobile `Drawer`, and `AdminNavbar`).
- `src/routes/`: `AppRouter.tsx` (all pages lazy-loaded via `React.lazy` + `<Suspense>`) and `ProtectedRoute.tsx` (auth + optional `requiredRole` guard -> renders `ForbiddenPage` on role mismatch, `NotFoundPage` on `*`).
- `src/lib/api/`: Centralized Axios `apiClient` (Bearer token + auto `/auth/refresh` retry) and 16 domain API modules (`*.api.ts`).
- `src/store/`: Typed Redux Toolkit store (`RootState`, `AppDispatch`) with 4 slices:
  - `authSlice.ts` (session, login/signup/logout)
  - `cartSlice.ts` (variant-aware cart, guest cart `localStorage` persistence + merge on login, select-to-checkout, wishlist, multi-layer vouchers)
  - `notificationSlice.ts` (realtime Socket.io notifications & unread count)
  - `uiSlice.ts` (`lang`: `vi`/`en`, `currency`: `USD`/`VND`, `theme`: `light`/`dark`)
- `src/lib/query/`: TanStack Query (`queryClient.ts`, `queryKeys`, `useCatalogQueries.ts`) for server state caching & invalidation.
- `src/providers/`: `AppProviders.tsx` (`Provider` + `QueryClientProvider` + Ant Design `<ConfigProvider>` with Lazada tokens & automatic `darkAlgorithm` + `AppBootstrap`).
- `src/hooks/`: Ergonomic typed hooks (`useAuth.ts`, `useShop.ts`, `useNotifications.ts`, `useI18n.ts`).
- `src/components/common/`: `ErrorBoundary.tsx`, `ConfirmModal.tsx`, `SkeletonGrid.tsx`, `Loading.tsx`.
- `public/manifest.webmanifest` + `public/sw.js`: PWA support registered in `main.tsx`.
- `vercel.json`: SPA fallback rewrite (`/(.*) -> /index.html`) for React Router on Vercel.

## 2. Path Aliases, Validation & Env
- Always use the `@/` alias configured in `vite.config.ts` and `tsconfig.json` instead of deep relative paths (`../../../`).
- Configure API base URL via `VITE_API_URL`. Checkout dynamically fetches VietQR bank config & VND exchange rate from `settingsApi.getPublic()` (with optional `VITE_BANK_*` fallbacks).
- Validate frontend forms with `react-hook-form` + `zod` (`@hookform/resolvers/zod`).
- `npm run build` runs `tsc --noEmit && vite build`.
