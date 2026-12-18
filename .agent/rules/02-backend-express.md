# Backend Rules (TypeScript + Express 4 + Prisma 6 + MongoDB + Redis + BullMQ + Socket.io + Cloudinary)

## 1. Module Structure (100% TypeScript)
- Domain modules live under `backend/src/modules/`:
  `auth`, `users`, `products`, `categories`, `coupons`, `cart`, `orders`, `reviews`, `uploads`, `shops`, `flash-sales`, `chat`, `notifications`, `analytics`, `settings`, `audit-logs`, `jobs`, `health`.
- Shared infrastructure lives under `backend/src/common/`:
  `constants` (`enums.ts`), `errors` (`app-error.ts`), `middlewares` (`authenticate`, `authorizeRoles`, `validate`, `idempotency`, `errorHandler`, `apiRateLimiter`, `authRateLimiter`), `redis` (`redis.service.ts`), `realtime` (`socket.ts`), `utils` (`async-handler.ts`, `serializers.ts`, `sequence.ts`, `sanitize.ts`).
- Configuration & types live under `backend/src/config/` and `backend/src/types/`:
  `env.ts`, `database.ts` (PrismaClient), `swagger.ts`, `upload.ts` (`multer.memoryStorage()` + **Cloudinary CDN** `upload_stream`), `types/express.d.ts`.
- Scripts live under `backend/src/scripts/`:
  `seed-all.ts` (one-command full DB reset & seed with Cloudinary curated images), `seed-admin.ts`, `seed-catalog.ts`, `sync-from-atlas.ts`.
- Tests live under `backend/tests/` (`security-and-utils.test.ts`, `api.e2e.test.ts`), configured via `jest.config.cjs` (`ts-jest`).

## 2. Prisma, Redis, BullMQ, Cloudinary & Production Conventions
- MongoDB MUST run as a Replica Set (`rs0` via `docker compose up -d` locally, or MongoDB Atlas in production) so Prisma `$transaction` works.
- Use `prisma db push` (`npm run prisma:push`) for MongoDB schema/index sync (Prisma does not use SQL `migrate` on MongoDB).
- `app.ts` enables `app.set("trust proxy", 1)` for Render/Nginx reverse proxies.
- Redis (`redis.service.ts`) and BullMQ (`jobs.service.ts`) automatically enable TLS (`tls: {}`) and decode `username`/`password` when `REDIS_URL` starts with `rediss://` (Upstash Redis).
- Rate limiters use `rate-limit-redis` with `passOnStoreError: true` and lazy `client.connect()`.
- All image uploads go strictly through **Cloudinary CDN** (`faxhion/products`, `faxhion/avatars`, `faxhion/reviews`) with `f_auto, q_auto` — never write uploaded files to local disk.
- Always invalidate product cache keys in `redis.service.js`/`redis.service.ts` on product create, update, bulk import, or delete.
- BullMQ worker (`jobs.service.ts`) runs when `RUN_WORKER !== "false"` with 3 repeatable schedules:
  - `expire-unpaid-orders` (every 5m): auto-cancels unpaid non-COD orders after 30m & restores stock.
  - `release-escrow` (every 15m): moves matured `pendingBalance` -> `balance` for shops.
  - `abandoned-cart-reminder` (every 6h): notifies users with carts untouched for >24h.
- Emit realtime events through `socket.ts` (`emitToUser`, `emitToChatRoom`) and `notifications.service.ts` (`notifyUser`).
