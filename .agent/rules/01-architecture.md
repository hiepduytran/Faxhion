# Architecture & Standalone Projects Rules

## 1. Project Layout (2 Independent Projects)
- `backend/`: Standalone Express + Prisma 6 + MongoDB 7 (Replica Set `rs0`) + Redis 7 + BullMQ + Socket.io REST & Realtime API (`/api/v1/*`, Swagger at `/api/docs`), verified with Jest + Supertest.
- `frontend/`: Standalone React 18 + Vite 5 SPA (with `React.lazy` route splitting + PWA) combining Storefront, Seller Center (`/seller/dashboard`), and Admin Portal (`/admin/*`).
- **Zero Coupling:** Never import files across `backend/` and `frontend/`.

## 2. RBAC, Anti-Fraud & Security Model
- **Roles:** `CUSTOMER` (default on signup), `SELLER` (promoted when shop is approved), `ADMIN` (created/promoted via `npm run seed:admin`).
- **Authentication:** Short-lived JWT Access Token (`Authorization: Bearer <token>`) + 7-day HttpOnly Refresh Token cookie (`/api/v1/auth/refresh`) with server-side `tokenVersion` revocation on logout, password reset, account block, or account anonymization.
- **Anti-Fraud & Idempotency:**
  - `POST /api/v1/orders` supports `Idempotency-Key` header cached in Redis (24h TTL) to prevent duplicate orders.
  - `CouponUsage` enforces 1 use per user per coupon (`@@unique([couponId, userId])`).
  - Accounts with `>= 3` orders and `>= 50%` cancellation rate are blocked from `COD` and must pay via Bank Transfer.
- **Escrow & Dispute:** Completed orders credit `Shop.pendingBalance` first and are automatically released to `Shop.balance` by BullMQ after `escrowDays` (default 3d) unless an open Dispute exists.
- **Validation, Sanitization & Audit:** All backend inputs are validated via Zod middleware, user-generated text is sanitized with `sanitizeText`, errors follow `{ success: false, statusCode, message, error, path, timestamp }`, and sensitive admin/seller actions write to `AuditLog`.
