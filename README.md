# Faxhion — Enterprise Multi-Vendor E-Commerce Marketplace

Full-stack fashion marketplace architected into **2 completely independent projects** with enterprise patterns:
- **`backend/`** — Express 4 + Node.js + **Prisma ORM 6** + **MongoDB 7 (Docker Replica Set)** + **Redis 7** + **BullMQ** + **Socket.io**
- **`frontend/`** — React 18 + **Vite 5** SPA unifying **Storefront**, **Seller Center**, and **Admin Portal**

---

## Key Features
- **Storefront & Discovery:** SKU Variants (Color × Size × Stock), Server-side Filter/Sort/Pagination, Realtime Search Autocomplete (Vietnamese accent-insensitive), Flash Sale Countdown, Wishlist, Official & Third-party Shop Storefronts (`/shop/:slug`).
- **Cart, Checkout & RMA:** Shop-grouped Cart with Select-to-Checkout checkboxes, automatic **Multi-Shop Sub-Order Splitting** (`parentOrderCode`), automatic Flash Sale pricing, Multi-layer Vouchers (`PLATFORM` + `SHOP` + `FREESHIP`), Address Book, Shipping Carriers (`STANDARD` / `EXPRESS`), Tracking Timeline, Customer Cancel & Return/Refund (RMA) with evidence images, Payment IPN Webhook (HMAC-SHA256).
- **Seller Center (`/seller/dashboard`):** Open Shop application, Wallet & Commission tracking, Payout requests, Product publishing, Shop Order fulfillment, and Shop Vouchers.
- **Admin Portal (`/admin/*`):** Analytics Dashboard (`/admin/dashboard`) with 7-day revenue chart, low-stock alerts & CSV export, Shop & Payout approvals, Flash Sales, Categories, Coupons, Products, Orders/RMA, and Reviews (with Shop Reply).
- **Realtime & Background Ops:** Socket.io live Chat (`/chat`) & Notification Bell, Redis product caching, and BullMQ auto-cancellation of expired unpaid orders.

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
│   └── src/
│       ├── config/            # env, database (Prisma), swagger, multer upload
│       ├── common/            # constants, errors, middlewares, redis, realtime, utils
│       ├── modules/           # auth, users, products, categories, coupons, cart, orders,
│       │                      # reviews, uploads, shops, flash-sales, chat, notifications,
│       │                      # analytics, jobs, health
│       ├── routes/            # /api/v1 router registry
│       ├── scripts/           # seed-admin.js, seed-catalog.js, sync-from-atlas.js
│       ├── app.js
│       └── server.js
└── frontend/                  # Standalone React 18 + Vite 5 SPA
    ├── vite.config.js
    └── src/
        ├── assets/            # shop/ and admin/ static media
        ├── components/        # common/, shop/, admin/
        ├── constants/         # Synced enums
        ├── context/           # AuthContext, SocketContext, ShopContext
        ├── layouts/           # ShopLayout, AdminLayout
        ├── lib/               # api/ (Axios client + 14 domain APIs), utils/
        ├── pages/             # shop/ (incl. SellerDashboard, Chat, Wishlist), admin/
        ├── routes/            # AppRouter, ProtectedRoute
        └── styles/            # enterprise-ui.css (design tokens + responsive mobile)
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
