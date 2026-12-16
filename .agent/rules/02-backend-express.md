# Backend Rules (Express + Prisma 6 + MongoDB + Redis + BullMQ + Socket.io)

## 1. Module Structure
- Domain modules live under `backend/src/modules/`:
  `auth`, `users`, `products`, `categories`, `coupons`, `cart`, `orders`, `reviews`, `uploads`, `shops`, `flash-sales`, `chat`, `notifications`, `analytics`, `jobs`, `health`.
- Shared infrastructure lives under `backend/src/common/`:
  `constants` (`enums.js`), `errors` (`AppError`), `middlewares` (`authenticate`, `authorizeRoles`, `validate`, `errorHandler`, `apiRateLimiter`, `authRateLimiter`), `redis` (`redis.service.js`), `realtime` (`socket.js`), `utils` (`asyncHandler`, `serializers.js`, `sequence.js`).
- Configuration lives under `backend/src/config/`:
  `env.js`, `database.js` (PrismaClient), `swagger.js`, `upload.js` (local Multer disk storage).

## 2. Prisma, Redis, BullMQ & Socket.io Conventions
- MongoDB MUST run as Replica Set `rs0` (`docker compose up -d`) so Prisma transactions work.
- Use `prisma db push` (`npm run prisma:push`) for MongoDB schema/index sync (Prisma does not use SQL `migrate` on MongoDB).
- Use `redis.service.js` gracefully (degrades cleanly without crashing if Redis is unavailable); always invalidate product cache keys on product create/delete.
- Keep `jobs.service.js` cron registration non-blocking; `expire-unpaid-orders` runs every 5 minutes.
- Emit realtime events through `socket.js` (`emitToUser`, `emitToChatRoom`) and `notifications.service.js` (`notifyUser`).
