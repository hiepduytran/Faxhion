# Faxhion Marketplace — Project Progress & Handoff

> **Last Updated:** 2026-12-17
> **Status:** Enterprise Architecture + Multi-Vendor Marketplace (Tiers 1–3) + **P0 & P1 Commercial Readiness** + **Lazada UI/UX Refactor (Ant Design 5 + Tailwind CSS)** completed and verified.

---

## 1. Completed Milestones

### Milestone 1 — Enterprise Architecture Refactor & Monorepo Split
- Refactored monolithic `backend/index.js` into modular domain-driven Express architecture (`backend/src/modules/*`, `common/`, `config/`, `routes/`).
- Merged legacy `admin/` into `frontend/`, migrated `frontend/` from CRA to **Vite 5** (`@/` alias), and removed `admin/` folder.
- Centralized all frontend HTTP calls in `frontend/src/lib/api/*.api.js` using Axios `apiClient` with automatic JWT refresh interceptor (`/api/v1/auth/refresh`).

### Milestone 2 — Local Docker Infrastructure & Prisma ORM 6 Migration
- Added `backend/docker-compose.yml`: `faxhion-mongo` (`mongo:7`, Replica Set `rs0`, port `27017`), `faxhion-redis` (`redis:7-alpine`, port `6379`), and `faxhion-mongo-express` (`http://localhost:8081`).
- Migrated 100% from Mongoose to **Prisma ORM 6** (`backend/prisma/schema.prisma`) with ACID transactions (`prisma.$transaction`) and global Prisma error mapping.
- Synced legacy Atlas data (`npm run db:sync-atlas`) into local Docker MongoDB and seeded admin, categories, vouchers, flagship shop, SKU variants, and Flash Sale.

### Milestone 3 — Tier 1 (Full E-Commerce Core)
- **Product SKU Variants:** `ProductVariant` (`sku`, `color`, `size`, `stock`, `price`) + `soldCount`; backfilled 10 variants for all 28 products; variant-aware cart keys (`productId::size::color`).
- **Search & Discovery:** `GET /api/v1/products` with category, search (Vietnamese accent-insensitive), min/max price, min rating, sort, pagination + `GET /api/v1/products/suggestions`.
- **Address Book & Wishlist:** Multiple shipping addresses (`/users/me/addresses`) + Wishlist toggle & `/wishlist`.
- **Shipping, Tracking & RMA:** `STANDARD` & `EXPRESS` shipping, `statusHistory` timeline, tracking code, customer cancel (`pending` -> stock restore), Return/Refund (RMA) with evidence photo upload, Admin RMA resolution.
- **Payment & Auth OTP:** Unified Bank Transfer (VietQR / VNPay / MoMo) + COD (removed `@paypal/react-paypal-js`), HMAC-SHA256 payment webhook (`POST /orders/webhook/payment`), Forgot/Reset Password 6-digit OTP (`PasswordReset`), migrated frontend form validation from `yup` to `zod`.
- **Reviews:** Backend purchase verification, photo uploads (`/uploads/review`), Admin Shop Reply.

### Milestone 4 — Tier 2 (Multi-Vendor Marketplace)
- **Shops & Seller Center:** `Shop` & `PayoutRequest` models, `SELLER` role, Shop Storefront (`/shop/:slug`), Full 4-tab Seller Center (`/seller/dashboard`: Wallet/Payouts, My Products, Shop Orders, Shop Vouchers), Admin Shop & Payout approvals (`/admin/shops`).
- **Multi-Shop Sub-Order Splitting & Select-to-Checkout:** Shop-grouped Cart with checkboxes & Select All; multi-shop checkout automatically splits into per-shop `Order` documents sharing `parentOrderCode` with per-shop commission (`platformFee`) & `sellerNetAmount`.
- **Flash Sales:** `FlashSale` model, live countdown on Home, automatic `salePrice` & atomic `soldCount`/`maxPerUser` enforcement inside `orders.service.js`, Admin manager (`/admin/flash_sales`).
- **Multi-Layer Vouchers:** `PLATFORM` + `SHOP` + `FREESHIP` voucher stacking.
- **Realtime Chat:** `ChatMessage` model, Socket.io rooms (`chat:${roomId}`), `/chat` page.

### Milestone 5 — Tier 3 (Scale, Realtime, State Architecture & Responsive UI)
- **Redis Caching & BullMQ Jobs:** Product hot-query caching (`redis.service.js`), BullMQ cron jobs (`expire-unpaid-orders`, `release-escrow`, `abandoned-cart-reminder`).
- **Realtime Notifications:** `Notification` model, Socket.io `notification:new`, live Notification Bell on Navbar.
- **Admin Analytics & Exports:** `/admin/dashboard` with GMV, commission, 7-day revenue bar chart, top products, low-stock alerts, CSV export, and multi-sheet Excel (`.xlsx`) export.
- **Frontend Enterprise Architecture:** Replaced React Contexts with **Redux Toolkit** (`auth`, `cart`, `notification`, `ui` slices) + **TanStack Query** (`useCatalogQueries`), added route-based `React.lazy` + Vite `manualChunks`, and responsive mobile design system (`enterprise-ui.css`).

### Milestone 6 — P0 & P1 Commercial Readiness
- **P0 Security, Anti-Fraud, Escrow & Testing:**
  - `Idempotency-Key` Redis middleware on `POST /orders`, `rate-limit-redis` store, `sanitizeText` XSS sanitizer.
  - Per-user 1-time coupon enforcement (`CouponUsage`), COD anti-fraud guard (`>= 3` orders & `>= 50%` cancel rate), Seller Escrow (`pendingBalance` -> BullMQ auto-release), Customer Dispute escalation & Admin arbitration (`POST/PATCH /orders/:id/dispute`), `AuditLog` + `/admin/audit_logs`.
  - **Jest + Supertest** automated test suite (`tests/security-and-utils.test.js`, `tests/api.e2e.test.js`).
  - Frontend `ErrorBoundary`, `403 ForbiddenPage`, `404 NotFoundPage`, `ConfirmModal`, `SkeletonGrid`.
- **P1 Admin, Seller & UX Completeness:**
  - Edit Product + SKU Variants modal (`PATCH /products/:id`), Bulk CSV Import (`POST /products/bulk-import`) + template download.
  - Admin User Management (`/admin/users`), CMS Site Settings (`/admin/settings`), Multi-sheet Excel Report (`exceljs`), VAT Invoice checkout option, Printable Invoice (`@media print`).
  - Guest Cart (`localStorage` + auto-merge via `POST /cart/merge`), Self-service Account Anonymization (`DELETE /users/me`).
  - Bilingual `i18n` (`VI`/`EN`), `USD`/`VND` currency toggle, Dark Mode (`[data-theme="dark"]`), and PWA (`manifest.webmanifest` + `sw.js`).

### Milestone 7 — Lazada-Inspired UI/UX Refactor (Ant Design 5 + Tailwind CSS)
- Installed **Ant Design 5 (`antd` + `@ant-design/icons`)** and **Tailwind CSS v3** (`preflight: false` for AntD compatibility, `darkMode: ["class", '[data-theme="dark"]']`), split `vendor-antd` in `vite.config.js`.
- Wrapped app in Ant Design `<ConfigProvider>` with Lazada signature brand tokens (`#0F146D` Deep Navy, `#F57224` Action Orange, `#2ABBE8` Buy-Now Cyan, `#E91E63` LazMall Pink, `#EFF0F5` Canvas) and automatic `darkAlgorithm` synced to Redux `ui.theme`.
- Refactored 100% of Storefront, Seller Center, Auth/Profile/Chat/Orders, Common (403/404/ConfirmModal/SkeletonGrid), and Admin Portal (AntD `Layout` + collapsible `#0F146D` `Sider` + `Menu` + `Table`/`Card`/`Statistic`/`Modal`) to Ant Design 5 + Tailwind CSS.
- Upgraded `RelatedProducts` to fetch category-matched items (`category` + `currentProductId`).

---

## 2. Current Seeded Local State & Verification Snapshot
- **Docker Infra:** `faxhion-mongo` (Healthy, `rs0`), `faxhion-redis` (Running), `faxhion-mongo-express` (`:8081`).
- **Admin Account:** `admin@faxhion.com` / `Admin@123` (`role: ADMIN`, owns `Faxhion Official` at `/shop/faxhion-official`).
- **Sample Vouchers:** `WELCOME10`, `SAVE20`, `FREESHIP`.
- **Data:** 28 active products (10 SKU variants each), 3 categories (`men`, `women`, `kid`), 1 active 24h Flash Sale.
- **Image Uploads:** Intentionally kept on local Multer disk storage (`backend/upload/images/`) for now.
- **Verified (2026-12-17):**
  - `prisma db push`: synced all collections & indexes cleanly (`140ms`).
  - `backend` Jest + Supertest: **2/2 suites, 10/10 tests PASSED** (`2.34s`).
  - `frontend` Vite build (AntD 5 + Tailwind CSS): **3249 modules transformed**, `10.51s`, 0 errors.

---

## 3. Remaining Roadmap (P2 & P3 — When Resuming)
1. **P2 — Third-Party Live Integrations (requires production API keys):**
   - Switch `backend/src/config/upload.js` + `uploads.controller.js` to **Cloudinary / AWS S3 / Cloudflare R2**.
   - Wire real **SePay / Casso (VietQR)**, **VNPay**, **MoMo** payment links into existing HMAC webhook.
   - Wire **GHN / GHTK** shipping API + **Resend / SMTP** real email delivery + **Google OAuth**.
2. **P3 — Production Deploy, Scale & Growth:**
   - `Dockerfile` (BE & FE), `docker-compose.prod.yml` (separate `api` & `worker`), Nginx SSL, GitHub Actions CI, automated MongoDB backup.
   - Observability (`Pino` structured logs + `Sentry`), complete Swagger OpenAPI docs for all 18 modules, White-Label packaging.
   - Discovery & AI: `RelatedProducts` by real category, `Recently Viewed`, `Meilisearch`, Loyalty Points, SEO Meta/OpenGraph/Sitemap, AI size/description assistant, optional TypeScript migration.
