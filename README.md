# Faxhion — Enterprise Multi-Vendor E-Commerce Marketplace

Full-stack fashion marketplace architected into **2 completely independent 100% TypeScript projects** with commercial-grade patterns:
- **`backend/`** — **TypeScript** + Express 4 + Node.js (`tsx`/`tsc`) + **Prisma ORM 6** + **MongoDB 7 (Replica Set / Atlas)** + **Redis 7 (Local / Upstash TLS)** + **BullMQ** + **Socket.io** + **Cloudinary CDN** + **Jest (`ts-jest`)/Supertest**
- **`frontend/`** — **TypeScript** + React 18 + **Vite 5** (lazy-loaded + PWA) + **Ant Design 5** + **Tailwind CSS v3** (Lazada-inspired UI/UX) + **Redux Toolkit** + **TanStack Query** + **Zod** unifying **Storefront**, **Seller Center**, and **Admin Portal**

### Live Production Deployment
- **Storefront & Admin Portal (Vercel):** https://faxhion.vercel.app
- **Backend API (Render):** https://faxhion-api.onrender.com
- **Swagger OpenAPI Docs:** https://faxhion-api.onrender.com/api/docs
- **Health Check:** https://faxhion-api.onrender.com/api/v1/health

---

## Key Features
- **Storefront & Discovery:** Lazada-inspired UI/UX (Ant Design 5 + Tailwind CSS), SKU Variants (Color × Size × Stock), Server-side Filter/Sort/Pagination with Skeleton loading, Realtime Search Autocomplete (Vietnamese accent-insensitive), Flash Sale Countdown, Category-matched Related Products, Wishlist, Official & Seller Shop Storefronts (`/shop/:slug`), Bilingual `VI/EN`, `USD/VND` currency toggle, Dark Mode, PWA installable.
- **Cart, Checkout, Escrow & RMA:** Guest Cart (`localStorage` auto-merged on login), Shop-grouped Cart with Select-to-Checkout checkboxes, automatic **Multi-Shop Sub-Order Splitting** (`parentOrderCode`), automatic Flash Sale pricing, Multi-layer Vouchers (`PLATFORM` + `SHOP` + `FREESHIP` with 1-use/user anti-fraud), **VietQR Bank Transfer** (dynamic bank config from Admin Site Settings) + **COD** (with anti-fraud guard), `Idempotency-Key` protection, Company VAT Invoice, Printable Invoice (`@media print`), Address Book, Tracking Timeline, Customer Cancel, Return/Refund (RMA), Platform Dispute arbitration, HMAC-SHA256 Payment Webhook.
- **Seller Center (`/seller/dashboard`):** 4-tab portal — Overview & Escrow Wallet/Payouts, My Products CRUD, Shop Orders fulfillment, and Shop Vouchers.
- **Admin Portal (`/admin/*`):** Ant Design collapsible dark navy Layout with Analytics Dashboard (`/admin/dashboard`), 7-day revenue chart, low-stock alerts, CSV & multi-sheet Excel (`.xlsx`) export, Edit Product + SKU Variants & Bulk CSV Import, Shop & Payout approvals, Flash Sales, Categories, Coupons, Orders/RMA/Disputes, Reviews (with Shop Reply), User Management (`/admin/users`), CMS Site Settings (`/admin/settings`), and Security Audit Logs (`/admin/audit_logs`).
- **Cloud Media, Realtime & Background Ops:** 100% **Cloudinary CDN** image uploads (`memoryStorage` + `upload_stream`), Socket.io live Chat (`/chat`) & Notification Bell, Redis product caching & distributed rate limiting, BullMQ cron jobs (auto-cancel expired unpaid orders, auto-release matured seller escrow, abandoned cart reminders).

---

## Project Structure

```text
Faxhion/
├── .agent/
│   ├── context/PROGRESS.md    # Live milestone log & handoff guide
│   └── rules/                 # Architecture, Backend & Frontend rules
├── .gitignore                 # Ignores node_modules, dist, .env
├── AGENTS.md                  # Developer & AI agent instructions
├── backend/                   # Standalone TypeScript Express + Prisma + MongoDB + Redis API
│   ├── docker-compose.yml     # Local MongoDB 7 (rs0) + Redis 7 + Mongo Express
│   ├── tsconfig.json          # TypeScript compiler config (src -> dist)
│   ├── jest.config.cjs        # ts-jest configuration
│   ├── prisma/schema.prisma   # Prisma 6 MongoDB schema (16 models)
│   ├── tests/                 # Jest + Supertest unit & E2E tests (*.test.ts)
│   └── src/
│       ├── config/            # env.ts, database.ts, swagger.ts, upload.ts (Cloudinary)
│       ├── common/            # constants, errors, middlewares, redis, realtime, utils
│       ├── modules/           # auth, users, products, categories, coupons, cart, orders,
│       │                      # reviews, uploads, shops, flash-sales, chat, notifications,
│       │                      # analytics, settings, audit-logs, jobs, health
│       ├── routes/            # /api/v1 router registry
│       ├── scripts/           # seed-all.ts, seed-admin.ts, seed-catalog.ts, sync-from-atlas.ts
│       ├── types/             # express.d.ts
│       ├── app.ts
│       └── server.ts
└── frontend/                  # Standalone TypeScript React 18 + Vite 5 SPA (PWA)
    ├── vite.config.ts         # @/ alias + vendor manualChunks (incl. vendor-antd)
    ├── tailwind.config.js     # Tailwind CSS v3 + Lazada palette + dark mode
    ├── vercel.json            # SPA rewrite rules for React Router on Vercel
    ├── tsconfig.json
    ├── public/                # manifest.webmanifest, sw.js
    └── src/
        ├── assets/            # shop/ and admin/ static media
        ├── components/        # common/, shop/, admin/ (.tsx)
        ├── constants/         # Synced enums.ts
        ├── hooks/             # useAuth.ts, useShop.ts, useNotifications.ts, useI18n.ts
        ├── layouts/           # ShopLayout.tsx, AdminLayout.tsx
        ├── lib/               # api/ (16 *.api.ts modules), query/, i18n/, realtime/, utils/
        ├── pages/             # common/ (403, 404), shop/, admin/ (.tsx)
        ├── providers/         # AppProviders.tsx (Redux + TanStack Query + AntD ConfigProvider)
        ├── routes/            # AppRouter.tsx (React.lazy), ProtectedRoute.tsx
        ├── store/             # Typed Redux Toolkit store (auth, cart, notification, ui slices)
        └── types/             # Shared TypeScript interfaces
```

---

## Quick Start (Local Development)

### 1. Start Local Infra & Backend (`backend/`)
```bash
cd backend
cp .env.example .env          # Configure DATABASE_URL, REDIS_URL & CLOUDINARY_*
docker compose up -d          # Starts MongoDB 7 (rs0), Redis 7, Mongo Express (:8081)
npm install
npm run prisma:push           # Syncs Prisma schema & indexes to MongoDB
npm run seed:all              # Resets & seeds full demo dataset (users, shops, 24 products, flash sale, vouchers, orders)
npm test                      # Runs Jest (ts-jest) + Supertest unit & E2E tests
npm run dev                   # Starts tsx watch dev server
```
- API Base URL: `http://localhost:4000/api/v1`
- Swagger Docs: `http://localhost:4000/api/docs`
- Health Check: `http://localhost:4000/api/v1/health`
- Mongo Express UI: `http://localhost:8081`

### 2. Start Frontend (`frontend/`)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
- Storefront: `http://localhost:5173/`
- Official Shop: `http://localhost:5173/shop/faxhion-official`
- Seller Center: `http://localhost:5173/seller/dashboard`
- Realtime Chat: `http://localhost:5173/chat`
- Admin Portal: `http://localhost:5173/admin/dashboard`

### Demo Accounts (from `npm run seed:all`)
- **Admin:** `admin@faxhion.com` / `Admin@123`
- **Seller 1:** `seller@faxhion.com` / `Seller@123` (`Urban Streetwear VN`)
- **Seller 2:** `boutique@faxhion.com` / `Seller@123` (`Luxe Minimalist Studio`)
- **Customer:** `customer@faxhion.com` / `Customer@123`
- **Vouchers:** `WELCOME10`, `SAVE20`, `FREESHIP`, `URBAN15`, `LUXE10`

---

## Production Cloud PaaS Deployment
- **Backend (Render — Root: `backend`):**
  - Build: `npm install --include=dev && npm run prisma:generate && npm run build`
  - Start: `npm start` (`node dist/server.js`)
  - Infra: **MongoDB Atlas** (`DATABASE_URL`) + **Upstash Redis** (`REDIS_URL=rediss://...`) + **Cloudinary** (`CLOUDINARY_*`), `NODE_ENV=production`, `CORS_ORIGIN=https://faxhion.vercel.app`.
- **Frontend (Vercel — Root: `frontend`):**
  - Build: `npm run build` (`tsc --noEmit && vite build`) | Output: `dist`
  - Env: `VITE_API_URL=https://faxhion-api.onrender.com/api/v1`
