# Backend Rules (Express + Prisma 6 + MongoDB + Redis + BullMQ + Socket.io)

## 1. Module Structure
- Domain modules live under `backend/src/modules/`:
  `auth`, `users`, `products`, `categories`, `coupons`, `cart`, `orders`, `reviews`, `uploads`, `shops`, `flash-sales`, `chat`, `notifications`, `analytics`, `settings`, `audit-logs`, `jobs`, `health`.
- Shared infrastructure lives under `backend/src/common/`:
  `constants` (`enums.js`), `errors` (`AppError`), `middlewares` (`authenticate`, `authorizeRoles`, `validate`, `idempotency`, `errorHandler`, `apiRateLimiter`, `authRateLimiter`), `redis` (`redis.service.js`), `realtime` (`socket.js`), `utils` (`asyncHandler`, `serializers.js`, `sequence.js`, `sanitize.js`).
- Configuration lives under `backend/src/config/`:
  `env.js`, `database.js` (PrismaClient), `swagger.js`, `upload.js` (local Multer disk storage).
- Tests live under `backend/tests/` (`security-and-utils.test.js`, `api.e2e.test.js`).

## 2. Prisma, Redis, BullMQ & Socket.io Conventions
- MongoDB MUST run as Replica Set `rs0` (`docker compose up -d`) so Prisma transactions work.
- Use `prisma db push` (`npm run prisma:push`) for MongoDB schema/index sync (Prisma does not use SQL `migrate` on MongoDB).
- Rate limiters use `rate-limit-redis` with `passOnStoreError: true` so the API degrades cleanly if Redis is temporarily unavailable.
- Always invalidate product cache keys in `redis.service.js` on product create, update, bulk import, or delete.
- BullMQ worker (`jobs.service.js`) runs 3 repeatable schedules non-blockingly:
  - `expire-unpaid-orders` (every 5m): auto-cancels unpaid non-COD orders after 30m & restores stock.
  - `release-escrow` (every 15m): moves matured `pendingBalance` -> `balance` for shops.
  - `abandoned-cart-reminder` (every 6h): notifies users with carts untouched for >24h.
- Emit realtime events through `socket.js` (`emitToUser`, `emitToChatRoom`) and `notifications.service.js` (`notifyUser`).
