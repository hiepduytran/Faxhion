"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const http = require("http");
const { env, validateEnv } = require("./config/env");
const { connectDatabase, disconnectDatabase } = require("./config/database");
const { connectRedis, disconnectRedis } = require("./common/redis/redis.service");
const { initSocket } = require("./common/realtime/socket");
const { initJobs, closeJobs } = require("./modules/jobs/jobs.service");
const { app } = require("./app");
async function bootstrap() {
    validateEnv();
    await connectDatabase();
    await connectRedis();
    const httpServer = http.createServer(app);
    initSocket(httpServer);
    if (env.enableWorker) {
        await initJobs();
    }
    httpServer.listen(env.port, () => {
        console.log(`[Server] Faxhion API running on ${env.appBaseUrl} (${env.nodeEnv})`);
        console.log(`[Swagger] Docs available at ${env.appBaseUrl}/api/docs`);
    });
    const shutdown = async (signal) => {
        console.log(`[Server] Received ${signal}, shutting down gracefully...`);
        httpServer.close(async () => {
            await closeJobs();
            await disconnectRedis();
            await disconnectDatabase();
            process.exit(0);
        });
    };
    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
}
bootstrap().catch((err) => {
    console.error("[Server] Failed to start:", err);
    process.exit(1);
});
//# sourceMappingURL=server.js.map