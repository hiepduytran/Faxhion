# Architecture & Standalone Projects Rules

## 1. Project Layout (2 Independent Projects)
- `backend/`: Standalone Express + Prisma 6 + MongoDB 7 (Replica Set `rs0`) + Redis 7 + BullMQ + Socket.io REST & Realtime API (`/api/v1/*`, Swagger at `/api/docs`).
- `frontend/`: Standalone React 18 + Vite 5 SPA combining Storefront, Seller Center (`/seller/dashboard`), and Admin Portal (`/admin/*`).
- **Zero Coupling:** Never import files across `backend/` and `frontend/`.

## 2. RBAC & Security Model
- **Roles:** `CUSTOMER` (default on signup), `SELLER` (promoted when shop is approved), `ADMIN` (created/promoted via `npm run seed:admin`).
- **Authentication:** Short-lived JWT Access Token (`Authorization: Bearer <token>`) + 7-day HttpOnly Refresh Token cookie (`/api/v1/auth/refresh`) with server-side `tokenVersion` revocation on logout/password reset.
- **Validation & Error Contract:** All backend inputs are validated via Zod middleware; all errors follow `{ success: false, statusCode, message, error, path, timestamp }`.
- **Server Authority:** Never trust client-supplied prices, discounts, shipping fees, or totals — backend calculates authoritative amounts from Prisma models inside `prisma.$transaction`.
