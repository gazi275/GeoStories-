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
exports.notificationWorker = void 0;
const bullmq_1 = require("bullmq");
const config_1 = __importDefault(require("../../../config"));
const logger_1 = __importDefault(require("../../logger"));
const prisma_1 = require("../../prisma");
const connection = {
    host: config_1.default.REDIS_HOST,
    port: config_1.default.REDIS_PORT,
    password: config_1.default.REDIS_PASSWORD,
};
// Notification Worker
exports.notificationWorker = new bullmq_1.Worker("notification", (job) => __awaiter(void 0, void 0, void 0, function* () {
    const { userId, title, body, data } = job.data;
    logger_1.default.info(`Processing notification job ${job.id} for user ${userId}`);
    try {
        // Create notification in database
        const notification = yield prisma_1.prisma.notifications.create({
            data: {
                receiverId: userId,
                title,
                body,
                read: false,
            },
        });
        // TODO: Send push notification via FCM
        // If you have FCM configured, add that logic here
        logger_1.default.info(`Notification created successfully: ${notification.id}`);
        return { success: true, notificationId: notification.id };
    }
    catch (error) {
        logger_1.default.error(`Failed to create notification:`, error);
        throw error; // Will trigger retry
    }
}), {
    connection,
    concurrency: 10, // Process 10 notifications at a time
});
// Notification Worker Events
exports.notificationWorker.on("completed", (job) => {
    logger_1.default.info(`✅ Notification job ${job.id} completed`);
});
exports.notificationWorker.on("failed", (job, err) => {
    logger_1.default.error(`❌ Notification job ${job === null || job === void 0 ? void 0 : job.id} failed:`, err.message);
});
exports.notificationWorker.on("error", (err) => {
    logger_1.default.error("Notification worker error:", err);
});
exports.default = exports.notificationWorker;
