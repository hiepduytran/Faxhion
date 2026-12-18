# Architecture & Standalone Projects Rules

## 1. Project Layout (2 Independent Projects — 100% TypeScript)
- `backend/`: Standalone TypeScript + Express 4 + Prisma 6 + MongoDB (Docker Replica Set `rs0` locally / MongoDB Atlas in production) + Redis 7 (local or Upstash `rediss://`) + BullMQ + Socket.io + Cloudinary CDN REST & Realtime API (`/api/v1/*`, Swagger at `/api/docs`), verified with Jest (`ts-jest`) + Supertest.
- `frontend/`: Standalone TypeScript + React 18 + Vite 5 SPA (Ant Design 5 + Tailwind CSS v3 Lazada UI, `React.lazy` route splitting + PWA + `vercel.json` SPA rewrites) combining Storefront, Seller Center (`/seller/dashboard`), and Admin Portal (`/admin/*`).
- **Zero Coupling:** Never import files across `backend/` and `frontend/`.

## 2. RBAC, Anti-Fraud & Security Model
- **Roles:** `CUSTOMER` (default on signup), `SELLER` (promoted when shop is approved), `ADMIN` (seeded via `npm run seed:all` or `npm run seed:admin`).
- **Authentication:** Short-lived JWT Access Token (`Authorization: Bearer <token>`) + 7-day HttpOnly Refresh Token cookie (`/api/v1/auth/refresh`, `sameSite: "none"` + `secure: true` in production) with server-side `tokenVersion` revocation on logout, password reset, account block, or account anonymization.
- **Anti-Fraud & Idempotency:**
  - `POST /api/v1/orders` supports `Idempotency-Key` header cached in Redis (24h TTL) to prevent duplicate orders.
  - `CouponUsage` enforces 1 use per user per coupon (`@@unique([couponId, userId])`).
  - Accounts with `>= 3` orders and `>= 50%` cancellation rate are blocked from `COD` and must pay via `VIETQR`.
- **Payment & Escrow:**
  - Supported methods: `VIETQR` (dynamic bank config from `SiteSettings` + `POST /api/v1/orders/webhook/payment` HMAC-SHA256 endpoint) and `COD`.
  - Delivered orders credit `Shop.pendingBalance` first and are automatically released to `Shop.balance` by BullMQ after `escrowDays` (default 3d) unless an open Dispute exists.
- **Validation, Sanitization & Audit:** All backend inputs are validated via Zod middleware, user-generated text is sanitized with `sanitizeText`, errors follow `{ success: false, statusCode, message, error, path, timestamp }`, and sensitive admin/seller actions write to `AuditLog`.
