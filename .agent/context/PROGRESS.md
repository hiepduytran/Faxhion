# Faxhion Marketplace — Project Progress & Handoff

> **Last Updated:** 2026-12-16
> **Status:** Core Enterprise Architecture + Full Multi-Vendor Marketplace (Tiers 1–3) completed & verified.

---

## 1. Completed Milestones

### Milestone 1 — Enterprise Architecture Refactor & Monorepo Split
- Refactored monolithic `backend/index.js` into modular domain-driven Express architecture (`backend/src/modules/*`, `common/`, `config/`, `routes/`).
- Merged legacy `admin/` into `frontend/`, migrated `frontend/` from CRA (`react-scripts`) to **Vite 5** (`@/` alias), and removed `admin/` folder.
- Centralized all frontend HTTP calls in `frontend/src/lib/api/*.api.js` using Axios `apiClient` with automatic JWT refresh interceptor (`/api/v1/auth/refresh`).

### Milestone 2 — Local Docker Infrastructure & Prisma ORM 6 Migration
- Added `backend/docker-compose.yml`:
  - `faxhion-mongo` (`mongo:7`, Replica Set `rs0`, port `27017`, persistent volume `faxhion_mongo_data`)
  - `faxhion-redis` (`redis:7-alpine`, port `6379`, persistent volume `faxhion_redis_data`)
  - `faxhion-mongo-express` (UI at `http://localhost:8081`)
- Migrated 100% from Mongoose to **Prisma ORM 6** (`backend/prisma/schema.prisma`) with full ACID transactions (`prisma.$transaction`) and global Prisma error mapping (`P2002` -> 409, `P2025` -> 404, `P2003/P2023` -> 400).
- Synced legacy Atlas data (`npm run db:sync-atlas`) into local Docker MongoDB and seeded default admin, categories, coupons, flagship shop, SKU variants, and an active Flash Sale.

### Milestone 3 — Tier 1 (Full E-Commerce Core)
- **Product SKU Variants:** `ProductVariant` (`sku`, `color`, `size`, `stock`, `price`) + `soldCount`; backfilled 10 variants (2 colors × 5 sizes) for all 28 products; variant-aware cart keys (`productId::size::color`).
- **Search & Discovery:** `GET /api/v1/products` with category, search (Vietnamese accent-insensitive), min/max price, min rating, sort (`newest`, `best_selling`, `top_rated`, `price_asc`, `price_desc`), pagination + `GET /api/v1/products/suggestions` autocomplete.
- **Address Book & Wishlist:** Multiple saved shipping addresses with default toggle (`/users/me/addresses`) + Wishlist toggle & `/wishlist` page.
- **Shipping, Tracking & RMA:** `STANDARD` (free ≥ \$100 else \$5) & `EXPRESS` (\$12), order `statusHistory` timeline, tracking code, customer order cancellation (`pending` -> auto stock restore), customer Return/Refund request with evidence image upload, Admin RMA resolution (`COMPLETED` refund + stock restore / `REJECTED`).
- **Payment Webhook & Auth OTP:** HMAC-SHA256 payment IPN webhook (`POST /api/v1/orders/webhook/payment`), `COD`/`PAYPAL`/`VNPAY`/`MOMO`/`VIETQR`, Forgot/Reset Password 6-digit OTP (`PasswordReset`, returns `devOtp` in non-production).
- **Reviews:** Purchase verification on backend, review photo uploads (`/uploads/review`), and Admin Shop Reply (`PATCH /reviews/:id/reply`).

### Milestone 4 — Tier 2 (Multi-Vendor Marketplace)
- **Shops & Seller Center:** `Shop` & `PayoutRequest` models, `SELLER` role, public Shop Storefront (`/shop/:slug`), Full 4-tab Seller Center (`/seller/dashboard`: Overview & Wallet/Payouts, My Products CRUD, Shop Orders fulfillment, Shop Vouchers CRUD), Admin Shop & Payout management (`/admin/shops`).
- **Multi-Shop Sub-Order Splitting & Select-to-Checkout:** Cart grouped by Shop with per-item checkboxes & Select All; checkout splits multi-shop carts into separate per-shop `Order` documents sharing `parentOrderCode`, calculates commission (`platformFee`) & `sellerNetAmount`, and only clears purchased keys from cart.
- **Flash Sales:** `FlashSale` model, live countdown on Home (`FlashSaleSection`), automatic `salePrice` & atomic `soldCount`/`maxPerUser` enforcement inside `orders.service.js`, Admin campaign manager (`/admin/flash_sales`).
- **Multi-Layer Vouchers:** `PLATFORM` + `SHOP` + `FREESHIP` voucher stacking.
- **Realtime Chat:** `ChatMessage` model, Socket.io rooms (`chat:${roomId}`), `/chat` page.

### Milestone 5 — Tier 3 (Scale, Realtime, Background Jobs, Analytics & Responsive UI)
- **Redis Caching:** `redis.service.js` caching hot product queries (60s TTL, auto-invalidated on writes).
- **BullMQ Jobs:** `jobs.service.js` running repeatable cron (`*/5 * * * *`) to auto-cancel unpaid non-COD orders after 30 minutes, restore stock, and notify users.
- **Realtime Notifications:** `Notification` model, Socket.io `notification:new` emission, live Notification Bell on Navbar.
- **Admin Analytics Dashboard (`/admin/dashboard`):** GMV revenue, platform commission, 7-day revenue bar chart, top selling products, low-stock alerts (`≤ 15`), and CSV order export.
- **Unified Enterprise UI & Mobile Responsiveness:** `frontend/src/styles/enterprise-ui.css` with unified design tokens and full Tablet/Mobile breakpoints across Storefront, Seller Center, and Admin Portal.
- **Unified Bank Transfer Checkout & Zod Validation:** Removed `@paypal/react-paypal-js` and `yup`; standardized Checkout on unified Bank Transfer (VietQR / VNPay / MoMo with dynamic VietQR preview) + COD, and migrated frontend form validation to `react-hook-form` + `zod` (`zodResolver`).
- **Route-Based Lazy Loading & Code Splitting:** All Storefront, Seller Center, and Admin routes in `AppRouter.jsx` use `React.lazy` + `<Suspense fallback={<Loading />}>`, paired with Vite `manualChunks` (`vendor-react`, `vendor-state`, `vendor-network`, `vendor-forms`, `vendor-icons`).
- **Redux Toolkit + TanStack Query State Architecture:** Replaced all 3 React Contexts with **Redux Toolkit** (`store/slices/authSlice.js`, `cartSlice.js`, `notificationSlice.js`) for client global state and **TanStack Query** (`lib/query/queryClient.js`, `useCatalogQueries.js`) for server state caching & invalidation, bootstrapped via `providers/AppProviders.jsx`.

---

## 2. Current Seeded Local State (Docker MongoDB `faxhion`)
- **Admin Account:** `admin@faxhion.com` / `Admin@123` (`role: ADMIN`, owns `Faxhion Official` shop at `/shop/faxhion-official`)
- **Sample Vouchers:** `WELCOME10` (10% off up to \$50), `SAVE20` (\$20 off orders ≥ \$100), `FREESHIP` (100% off shipping)
- **Categories:** `men`, `women`, `kid`
- **Products:** 28 active products (each with 10 Color×Size SKU variants)
- **Flash Sale:** 1 active 24h Flash Sale with 4 products
- **Image Uploads:** Intentionally kept on local Multer disk storage (`backend/upload/images/`) for now.

---

## 3. Verification Snapshot
- `backend`: Express app loads cleanly; Prisma 6 connected to local Docker MongoDB RS; Redis 7 connected; `orders`, `shops`, `flash-sales`, `coupons`, `analytics` verified live.
- `frontend`: `vite build` passes cleanly (`263 modules transformed`, `1.46s`, 0 errors).

---

## 4. Next Steps / Future Roadmap (When Resuming)
1. **Production Readiness & Testing (Recommended Next):**
   - Add `Jest + Supertest` Unit & E2E test suite for critical flows (Sub-Order splitting, SKU stock decrement/rollback, Flash Sale pricing, Voucher stacking, RMA refund, Payment Webhook HMAC).
   - Add `Dockerfile` (backend & frontend), `docker-compose.prod.yml`, Nginx SSL reverse proxy config, and GitHub Actions CI.
   - Add `AuditLog` model tracking Admin & Seller mutations.
2. **Third-Party Production Integrations (When API Keys Ready):**
   - Switch `backend/src/config/upload.js` + `uploads.controller.js` from local Multer disk to **Cloudinary / AWS S3 / Cloudflare R2**.
   - Wire real **VNPay / MoMo / VietQR** checkout URL/QR generation into existing webhook flow.
   - Wire real **SMTP / Resend** email delivery for OTP & order receipts + **Google OAuth**.
3. **Scale & Growth (Optional):**
   - **Meilisearch / Elasticsearch** for typo-tolerant search & facet counts.
   - **Recently Viewed** products, recommendations, and **Loyalty Coins**.
