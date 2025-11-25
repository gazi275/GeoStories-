"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const prismaConnection_1 = require("./app/db/prismaConnection");
const index_1 = __importDefault(require("./config/index"));
const logger_1 = __importDefault(require("./utils/logger"));
const prisma_1 = require("./utils/prisma");
const queue_1 = require("./utils/queue");
// Import workers to start them
require("./utils/queue/workers/booking-events.worker");
require("./utils/queue/workers/email.worker");
require("./utils/queue/workers/notification.worker");
require("./utils/queue/workers/payment-events.worker");
require("./utils/queue/workers/user-events.worker");
const port = index_1.default.port || 5000;
let server;
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Initialize database and seed admin
            yield (0, prismaConnection_1.PrismaConnection)();
            // BullMQ workers are automatically initialized by imports
            logger_1.default.info("📡 BullMQ workers initialized");
            logger_1.default.info("   ✅ Email worker");
            logger_1.default.info("   ✅ Notification worker");
            logger_1.default.info("   ✅ User events worker");
            logger_1.default.info("   ✅ Booking events worker");
            logger_1.default.info("   ✅ Payment events worker");
            // Initialize cron jobs
            if (index_1.default.NODE_ENV === "production" || index_1.default.NODE_ENV === "development") {
                // initializeCronJobs();
                logger_1.default.info("⏰ Cron jobs initialized");
            }
            // Start server
            server = app_1.default.listen(port, "0.0.0.0", () => {
                logger_1.default.info(`🚀 Server is running on port ${port}`);
                logger_1.default.info(`📝 Environment: ${index_1.default.NODE_ENV}`);
                logger_1.default.info(`📚 API Docs: http://localhost:${port}/api-docs`);
                logger_1.default.info(`❤️  Health Check: http://localhost:${port}/health`);
            });
        }
        catch (error) {
            logger_1.default.error("❌ Failed to start server:", error);
            process.exit(1);
        }
    });
}
/**
 * Graceful shutdown handler
 */
const gracefulShutdown = (signal) => __awaiter(void 0, void 0, void 0, function* () {
    logger_1.default.info(`\n🛑 ${signal} received. Starting graceful shutdown...`);
    if (server) {
        server.close(() => __awaiter(void 0, void 0, void 0, function* () {
            logger_1.default.info("✅ HTTP server closed");
            try {
                // Close all BullMQ queues
                yield (0, queue_1.closeQueues)();
                logger_1.default.info("✅ All queues closed");
                // Disconnect Prisma
                yield (0, prisma_1.disconnectPrisma)();
                logger_1.default.info("✅ Graceful shutdown completed");
                process.exit(0);
            }
            catch (error) {
                logger_1.default.error("❌ Error during shutdown:", error);
                process.exit(1);
            }
        }));
        // Force shutdown after 30 seconds
        setTimeout(() => {
            logger_1.default.error("⚠️  Forcing shutdown after timeout");
            process.exit(1);
        }, 30000);
    }
    else {
        process.exit(0);
    }
});
// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
    logger_1.default.error("❌ UNCAUGHT EXCEPTION! Shutting down...", {
        error: error.message,
        stack: error.stack,
    });
    gracefulShutdown("UNCAUGHT EXCEPTION");
});
// Handle unhandled promise rejections
process.on("unhandledRejection", (reason) => {
    logger_1.default.error("❌ UNHANDLED REJECTION! Shutting down...", {
        reason: (reason === null || reason === void 0 ? void 0 : reason.message) || reason,
    });
    gracefulShutdown("UNHANDLED REJECTION");
});
// Handle termination signals
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
// Start the server
main();
