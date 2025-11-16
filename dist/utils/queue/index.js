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
exports.closeQueues = exports.queues = exports.addPaymentEventJob = exports.addBookingEventJob = exports.addUserEventJob = exports.addBackgroundJob = exports.addReportJob = exports.addImageProcessingJob = exports.addNotificationJob = exports.addEmailJob = exports.paymentEventsQueue = exports.bookingEventsQueue = exports.userEventsQueue = exports.backgroundJobsQueue = exports.reportQueue = exports.imageProcessingQueue = exports.notificationQueue = exports.emailQueue = void 0;
const bullmq_1 = require("bullmq");
const config_1 = __importDefault(require("../../config"));
const logger_1 = __importDefault(require("../logger"));
// Create connection for BullMQ
const connection = {
    host: config_1.default.REDIS_HOST,
    port: config_1.default.REDIS_PORT,
    password: config_1.default.REDIS_PASSWORD,
};
// Email Queue
exports.emailQueue = new bullmq_1.Queue("email", { connection });
// Notification Queue
exports.notificationQueue = new bullmq_1.Queue("notification", { connection });
// Image Processing Queue
exports.imageProcessingQueue = new bullmq_1.Queue("image-processing", { connection });
// Report Generation Queue
exports.reportQueue = new bullmq_1.Queue("report", { connection });
// Background Jobs Queue
exports.backgroundJobsQueue = new bullmq_1.Queue("background-jobs", { connection });
// User Events Queue - NEW!
exports.userEventsQueue = new bullmq_1.Queue("user-events", { connection });
// Booking Events Queue - NEW!
exports.bookingEventsQueue = new bullmq_1.Queue("booking-events", { connection });
// Payment Events Queue - NEW!
exports.paymentEventsQueue = new bullmq_1.Queue("payment-events", { connection });
// Queue Events for monitoring
const emailQueueEvents = new bullmq_1.QueueEvents("email", { connection });
const notificationQueueEvents = new bullmq_1.QueueEvents("notification", { connection });
// Email Queue Event Listeners
emailQueueEvents.on("completed", ({ jobId }) => {
    logger_1.default.info(`Email job ${jobId} completed successfully`);
});
emailQueueEvents.on("failed", ({ jobId, failedReason }) => {
    logger_1.default.error(`Email job ${jobId} failed:`, failedReason);
});
// Notification Queue Event Listeners
notificationQueueEvents.on("completed", ({ jobId }) => {
    logger_1.default.info(`Notification job ${jobId} completed successfully`);
});
notificationQueueEvents.on("failed", ({ jobId, failedReason }) => {
    logger_1.default.error(`Notification job ${jobId} failed:`, failedReason);
});
// Helper functions to add jobs to queues
/**
 * Add email to queue
 */
const addEmailJob = (emailData, options) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const job = yield exports.emailQueue.add("send-email", emailData, {
            attempts: (options === null || options === void 0 ? void 0 : options.attempts) || 3,
            backoff: {
                type: "exponential",
                delay: 2000,
            },
            delay: (options === null || options === void 0 ? void 0 : options.delay) || 0,
            priority: (options === null || options === void 0 ? void 0 : options.priority) || 1,
            removeOnComplete: 100, // Keep last 100 completed jobs
            removeOnFail: 50, // Keep last 50 failed jobs
        });
        logger_1.default.info(`Email job added to queue: ${job.id}`);
        return job;
    }
    catch (error) {
        logger_1.default.error("Failed to add email job to queue:", error);
        throw error;
    }
});
exports.addEmailJob = addEmailJob;
/**
 * Add notification to queue
 */
const addNotificationJob = (notificationData, options) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const job = yield exports.notificationQueue.add("send-notification", notificationData, {
            attempts: 3,
            backoff: {
                type: "exponential",
                delay: 1000,
            },
            delay: (options === null || options === void 0 ? void 0 : options.delay) || 0,
            priority: (options === null || options === void 0 ? void 0 : options.priority) || 1,
            removeOnComplete: 100,
            removeOnFail: 50,
        });
        logger_1.default.info(`Notification job added to queue: ${job.id}`);
        return job;
    }
    catch (error) {
        logger_1.default.error("Failed to add notification job to queue:", error);
        throw error;
    }
});
exports.addNotificationJob = addNotificationJob;
/**
 * Add image processing job to queue
 */
const addImageProcessingJob = (imageData, options) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const job = yield exports.imageProcessingQueue.add("process-image", imageData, {
            attempts: 2,
            backoff: {
                type: "fixed",
                delay: 5000,
            },
            priority: (options === null || options === void 0 ? void 0 : options.priority) || 1,
            removeOnComplete: 50,
            removeOnFail: 25,
        });
        logger_1.default.info(`Image processing job added to queue: ${job.id}`);
        return job;
    }
    catch (error) {
        logger_1.default.error("Failed to add image processing job to queue:", error);
        throw error;
    }
});
exports.addImageProcessingJob = addImageProcessingJob;
/**
 * Add report generation job to queue
 */
const addReportJob = (reportData, options) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const job = yield exports.reportQueue.add("generate-report", reportData, {
            attempts: 2,
            backoff: {
                type: "fixed",
                delay: 10000,
            },
            priority: (options === null || options === void 0 ? void 0 : options.priority) || 1,
            removeOnComplete: 50,
            removeOnFail: 25,
        });
        logger_1.default.info(`Report generation job added to queue: ${job.id}`);
        return job;
    }
    catch (error) {
        logger_1.default.error("Failed to add report job to queue:", error);
        throw error;
    }
});
exports.addReportJob = addReportJob;
/**
 * Add background job to queue
 */
const addBackgroundJob = (jobName, jobData, options) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const job = yield exports.backgroundJobsQueue.add(jobName, jobData, {
            attempts: 3,
            backoff: {
                type: "exponential",
                delay: 2000,
            },
            delay: (options === null || options === void 0 ? void 0 : options.delay) || 0,
            repeat: options === null || options === void 0 ? void 0 : options.repeat,
            removeOnComplete: 100,
            removeOnFail: 50,
        });
        logger_1.default.info(`Background job added to queue: ${job.id}`);
        return job;
    }
    catch (error) {
        logger_1.default.error("Failed to add background job to queue:", error);
        throw error;
    }
});
exports.addBackgroundJob = addBackgroundJob;
/**
 * Add user event to queue
 */
const addUserEventJob = (eventType, eventData) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const job = yield exports.userEventsQueue.add(`user.${eventType}`, eventData, {
            attempts: 3,
            backoff: {
                type: "exponential",
                delay: 1000,
            },
            removeOnComplete: 200,
            removeOnFail: 100,
        });
        logger_1.default.info(`User event job added: user.${eventType} - ${job.id}`);
        return job;
    }
    catch (error) {
        logger_1.default.error(`Failed to add user event job:`, error);
        throw error;
    }
});
exports.addUserEventJob = addUserEventJob;
/**
 * Add booking event to queue
 */
const addBookingEventJob = (eventType, eventData) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const job = yield exports.bookingEventsQueue.add(`booking.${eventType}`, eventData, {
            attempts: 3,
            backoff: {
                type: "exponential",
                delay: 1000,
            },
            removeOnComplete: 200,
            removeOnFail: 100,
        });
        logger_1.default.info(`Booking event job added: booking.${eventType} - ${job.id}`);
        return job;
    }
    catch (error) {
        logger_1.default.error(`Failed to add booking event job:`, error);
        throw error;
    }
});
exports.addBookingEventJob = addBookingEventJob;
/**
 * Add payment event to queue
 */
const addPaymentEventJob = (eventType, eventData) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const job = yield exports.paymentEventsQueue.add(`payment.${eventType}`, eventData, {
            attempts: 3,
            backoff: {
                type: "exponential",
                delay: 1000,
            },
            priority: eventType === "failed" ? 2 : 1, // Higher priority for failures
            removeOnComplete: 200,
            removeOnFail: 100,
        });
        logger_1.default.info(`Payment event job added: payment.${eventType} - ${job.id}`);
        return job;
    }
    catch (error) {
        logger_1.default.error(`Failed to add payment event job:`, error);
        throw error;
    }
});
exports.addPaymentEventJob = addPaymentEventJob;
// Export queues for external access
exports.queues = {
    email: exports.emailQueue,
    notification: exports.notificationQueue,
    imageProcessing: exports.imageProcessingQueue,
    report: exports.reportQueue,
    backgroundJobs: exports.backgroundJobsQueue,
    userEvents: exports.userEventsQueue,
    bookingEvents: exports.bookingEventsQueue,
    paymentEvents: exports.paymentEventsQueue,
};
// Graceful shutdown
const closeQueues = () => __awaiter(void 0, void 0, void 0, function* () {
    yield Promise.all([
        exports.emailQueue.close(),
        exports.notificationQueue.close(),
        exports.imageProcessingQueue.close(),
        exports.reportQueue.close(),
        exports.backgroundJobsQueue.close(),
        exports.userEventsQueue.close(),
        exports.bookingEventsQueue.close(),
        exports.paymentEventsQueue.close(),
        emailQueueEvents.close(),
        notificationQueueEvents.close(),
    ]);
    logger_1.default.info("✅ All queues closed");
});
exports.closeQueues = closeQueues;
