# Faxhion Marketplace — Agent & Architecture Instructions

## 1. Mandatory Session Protocol
- **BEFORE starting any task:** Read `.agent/context/PROGRESS.md` to understand current progress, completed milestones, seeded test data, and next roadmap items.
- **BEFORE complex feature work:** Read `.agent/rules/01-architecture.md`, `02-backend-express.md`, and `03-frontend-vite.md`.
- **AFTER completing any task:** Update `.agent/context/PROGRESS.md` with what was changed, verified, and what comes next.

## 2. Locked Tech Stack (2 Standalone Projects — 100% TypeScript)
- **Backend (`backend/`):** **TypeScript** + Express 4 + Node.js (`tsx` dev, `tsc` -> `dist/`), **Prisma ORM 6**, **MongoDB 7 (Docker Replica Set `rs0`)**, **Redis 7**, **BullMQ**, **Socket.io**, JWT Access/Refresh Auth (`bcryptjs` + HttpOnly refresh cookie + `tokenVersion`), RBAC (`CUSTOMER` / `SELLER` / `ADMIN`), Zod request validation, Helmet, Redis-backed Rate Limiting (`rate-limit-redis`), Idempotency (`Idempotency-Key` in Redis), XSS Sanitization, `AuditLog`, Multer (`memoryStorage`) + **Cloudinary CDN** image uploads, ExcelJS reporting, Swagger OpenAPI (`/api/docs`), Global `errorHandler`, **Jest + ts-jest + Supertest** test suite.
- **Frontend (`frontend/`):** **TypeScript** + React 18 + Vite 5 (route-based `React.lazy` + vendor `manualChunks` + PWA), **Ant Design 5 (`antd` + `@ant-design/icons`) + Tailwind CSS v3** (Lazada-inspired UI/UX), React Router v6 (Storefront + Seller Center + Admin Portal merged in one SPA), **Redux Toolkit** (`auth`, `cart`, `notification`, `ui` slices) + **TanStack Query** (server state cache & invalidation), Axios (`apiClient` with automatic JWT refresh interceptor), `socket.io-client`, `react-hook-form` + `zod`, `react-hot-toast`, bilingual `i18n` (`VI`/`EN`), `USD`/`VND` currency toggle, Dark Mode.

## 3. Core Commands (Run inside each folder)
- **Backend (`cd backend`):**
  - Start local infra (MongoDB RS + Redis + Mongo Express): `docker compose up -d`
  - Generate Prisma client / Push schema: `npm run prisma:generate` / `npm run prisma:push`
  - Open Prisma Studio: `npm run prisma:studio`
  - Reset & seed full demo dataset (5 users, 3 shops, 24 Cloudinary products, Flash Sale, 5 vouchers, 6 orders, reviews, payouts, chat): `npm run seed:all`
  - Typecheck / Build (`dist/`): `npm run typecheck` / `npm run build`
  - Run Unit & E2E tests (Jest + `ts-jest` + Supertest): `npm test`
  - Dev server (`tsx watch`): `npm run dev`
- **Frontend (`cd frontend`):**
  - Dev server: `npm run dev`
  - Typecheck / Production build (`tsc --noEmit && vite build`): `npm run typecheck` / `npm run build`
  - Preview build: `npm run preview`

## 4. Non-Negotiable Architecture Rules
1. **Strict 2-Folder Independence:** Keep `backend/` and `frontend/` 100% independent (no cross-folder imports). Keep shared constants/enums synchronized between `backend/src/common/constants/enums.ts` and `frontend/src/constants/enums.ts`.
2. **Modular Domain-Driven Backend:** Every feature lives in `backend/src/modules/<domain>/` with clear separation: `*.validation.ts`, `*.service.ts`, `*.controller.ts`, `*.routes.ts`, backed by `backend/prisma/schema.prisma`. Keep business logic inside services, never in controllers.
3. **Centralized Frontend API Layer:** Never call raw `fetch("http://localhost:4000/...")` in components. All HTTP calls must go through `frontend/src/lib/api/*.api.ts` using `apiClient`.
4. **Role-Based Access Control:** Admin endpoints require `authenticate` + `authorizeRoles(ROLES.ADMIN)`, Seller endpoints require `authorizeRoles(ROLES.SELLER, ROLES.ADMIN)`, and `/admin/*` routes are wrapped in `<ProtectedRoute requiredRole={ROLES.ADMIN}>` on the frontend (rendering `403 ForbiddenPage` on mismatch).
5. **Transaction, Anti-Fraud & Audit Safety:** Multi-step state mutations (checkout Sub-Order splitting, variant stock decrement, Flash Sale slot increment, per-user `CouponUsage` enforcement, Escrow `pendingBalance` settlement, RMA/Dispute refund & stock restore, seller payout deduction) MUST execute inside `prisma.$transaction(async (tx) => ...)` and log sensitive Admin/Seller actions via `logAudit`.
