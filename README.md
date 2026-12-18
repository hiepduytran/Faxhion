# Faxhion — Enterprise Multi-Vendor E-Commerce Marketplace

Full-stack fashion marketplace architected into **2 completely independent projects** with commercial-grade patterns:
- **`backend/`** — **TypeScript** + Express 4 + Node.js (`tsx`/`tsc`) + **Prisma ORM 6** + **MongoDB 7 (Docker Replica Set)** + **Redis 7** + **BullMQ** + **Socket.io** + **Jest (`ts-jest`)/Supertest**
- **`frontend/`** — **TypeScript** + React 18 + **Vite 5** (lazy-loaded + PWA) + **Ant Design 5** + **Tailwind CSS v3** (Lazada-inspired UI/UX) + **Redux Toolkit** + **TanStack Query** + **Zod** unifying **Storefront**, **Seller Center**, and **Admin Portal**

---

## Key Features
- **Storefront & Discovery:** SKU Variants (Color × Size × Stock), Server-side Filter/Sort/Pagination with Skeleton loading, Realtime Search Autocomplete (Vietnamese accent-insensitive), Flash Sale Countdown, Wishlist, Official & Seller Shop Storefronts (`/shop/:slug`), Bilingual `VI/EN`, `USD/VND` currency toggle, Dark Mode, PWA installable.
- **Cart, Checkout, Escrow & RMA:** Guest Cart (`localStorage` auto-merged on login), Shop-grouped Cart with Select-to-Checkout checkboxes, automatic **Multi-Shop Sub-Order Splitting** (`parentOrderCode`), automatic Flash Sale pricing, Multi-layer Vouchers (`PLATFORM` + `SHOP` + `FREESHIP` with 1-use/user anti-fraud), unified **Bank Transfer (VietQR / VNPay / MoMo)** + COD (with anti-fraud guard), `Idempotency-Key` protection, Company VAT Invoice, Printable Invoice (`@media print`), Address Book, Tracking Timeline, Customer Cancel, Return/Refund (RMA), Platform Dispute arbitration, HMAC-SHA256 Payment Webhook.
- **Seller Center (`/seller/dashboard`):** 4-tab portal — Overview & Escrow Wallet/Payouts, My Products CRUD, Shop Orders fulfillment, and Shop Vouchers.
- **Admin Portal (`/admin/*`):** Analytics Dashboard (`/admin/dashboard`) with 7-day revenue chart, low-stock alerts, CSV & multi-sheet Excel (`.xlsx`) export, Edit Product + SKU Variants & Bulk CSV Import, Shop & Payout approvals, Flash Sales, Categories, Coupons, Orders/RMA/Disputes, Reviews (with Shop Reply), User Management (`/admin/users`), CMS Site Settings (`/admin/settings`), and Security Audit Logs (`/admin/audit_logs`).
- **Realtime & Background Ops:** Socket.io live Chat (`/chat`) & Notification Bell, Redis product caching & distributed rate limiting, BullMQ cron jobs (auto-cancel expired unpaid orders, auto-release matured seller escrow, abandoned cart reminders).

---

## Project Structure

```text
Faxhion/
├── .agent/
│   ├── context/PROGRESS.md    # Live milestone log & handoff guide
│   └── rules/                 # Architecture, Backend & Frontend rules
├── AGENTS.md                  # Developer & AI agent instructions
├── backend/                   # Standalone Express + Prisma + MongoDB + Redis API
│   ├── docker-compose.yml     # MongoDB 7 (rs0) + Redis 7 + Mongo Express
│   ├── prisma/schema.prisma   # Prisma 6 MongoDB schema
│   ├── tests/                 # Jest + Supertest unit & E2E tests
│   └── src/
│       ├── config/            # env, database (Prisma), swagger, multer upload
│       ├── common/            # constants, errors, middlewares, redis, realtime, utils
│       ├── modules/           # auth, users, products, categories, coupons, cart, orders,
│       │                      # reviews, uploads, shops, flash-sales, chat, notifications,
│       │                      # analytics, settings, audit-logs, jobs, health
│       ├── routes/            # /api/v1 router registry
│       ├── scripts/           # seed-admin.js, seed-catalog.js, sync-from-atlas.js
│       ├── app.js
│       └── server.js
└── frontend/                  # Standalone React 18 + Vite 5 SPA (PWA)
    ├── vite.config.js         # @/ alias + vendor manualChunks
    ├── public/                # manifest.webmanifest, sw.js
    └── src/
        ├── assets/            # shop/ and admin/ static media
        ├── components/        # common/ (ErrorBoundary, ConfirmModal, SkeletonGrid), shop/, admin/
        ├── constants/         # Synced enums
        ├── hooks/             # useAuth, useShop, useNotifications, useI18n
        ├── layouts/           # ShopLayout, AdminLayout
        ├── lib/               # api/ (16 modules), query/ (TanStack Query), i18n/, realtime/, utils/
        ├── pages/             # common/ (403, 404), shop/, admin/
        ├── providers/         # AppProviders (Redux + TanStack Query + Socket.io bootstrap)
        ├── routes/            # AppRouter (React.lazy), ProtectedRoute
        ├── store/             # Redux Toolkit store (auth, cart, notification, ui slices)
        └── styles/            # enterprise-ui.css (design tokens, dark mode, print, responsive)
```

---

## Quick Start

### 1. Start Local Infra & Backend (`backend/`)
```bash
cd backend
cp .env.example .env
docker compose up -d          # Starts MongoDB 7 (rs0), Redis 7, Mongo Express (:8081)
npm install
npm run prisma:push           # Syncs Prisma schema & indexes to MongoDB
npm run seed:admin            # Creates admin@faxhion.com / Admin@123
npm run seed:catalog          # Seeds categories, vouchers (WELCOME10, SAVE20, FREESHIP),
                              # flagship shop, SKU variants & 24h Flash Sale
npm test                      # Runs Jest + Supertest unit & E2E tests
npm run dev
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
- Admin Portal: `http://localhost:5173/admin/dashboard` *(login with `admin@faxhion.com` / `Admin@123`)*
