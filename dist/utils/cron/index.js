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
exports.initializeCronJobs = initializeCronJobs;
exports.isValidCronExpression = isValidCronExpression;
exports.scheduleJob = scheduleJob;
const node_cron_1 = __importDefault(require("node-cron"));
const logger_1 = __importDefault(require("../logger"));
const prisma_1 = require("../prisma");
const backupDatabase_1 = require("./jobs/backupDatabase");
const cleanupLogs_1 = require("./jobs/cleanupLogs");
const cleanupOTPs_1 = require("./jobs/cleanupOTPs");
const generateReports_1 = require("./jobs/generateReports");
/**
 * Initialize all cron jobs
 */
function initializeCronJobs() {
    logger_1.default.info("Initializing cron jobs...");
    // Cleanup expired OTPs - Every day at 00:00 (midnight)
    node_cron_1.default.schedule("0 0 * * *", () => __awaiter(this, void 0, void 0, function* () {
        logger_1.default.info("Running OTP cleanup job");
        try {
            yield (0, cleanupOTPs_1.cleanupExpiredOTPs)();
            logger_1.default.info("OTP cleanup job completed successfully");
        }
        catch (error) {
            logger_1.default.error("OTP cleanup job failed:", error);
        }
    }));
    // Generate daily reports - Every day at 01:00 (1 AM)
    node_cron_1.default.schedule("0 1 * * *", () => __awaiter(this, void 0, void 0, function* () {
        logger_1.default.info("Running daily reports generation job");
        try {
            yield (0, generateReports_1.generateDailyReports)();
            logger_1.default.info("Daily reports generation completed successfully");
        }
        catch (error) {
            logger_1.default.error("Daily reports generation failed:", error);
        }
    }));
    // Cleanup old logs - Every week on Sunday at 02:00 (2 AM)
    node_cron_1.default.schedule("0 2 * * 0", () => __awaiter(this, void 0, void 0, function* () {
        logger_1.default.info("Running log cleanup job");
        try {
            yield (0, cleanupLogs_1.cleanupOldLogs)();
            logger_1.default.info("Log cleanup completed successfully");
        }
        catch (error) {
            logger_1.default.error("Log cleanup failed:", error);
        }
    }));
    // Database backup - Every day at 03:00 (3 AM)
    node_cron_1.default.schedule("0 3 * * *", () => __awaiter(this, void 0, void 0, function* () {
        logger_1.default.info("Running database backup job");
        try {
            yield (0, backupDatabase_1.backupDatabase)();
            logger_1.default.info("Database backup completed successfully");
        }
        catch (error) {
            logger_1.default.error("Database backup failed:", error);
        }
    }));
    // Cleanup inactive sessions - Every 6 hours
    node_cron_1.default.schedule("0 */6 * * *", () => __awaiter(this, void 0, void 0, function* () {
        logger_1.default.info("Running inactive session cleanup job");
        try {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            // Clean up old OTPs and inactive records
            const deletedCount = yield prisma_1.prisma.otp.deleteMany({
                where: {
                    createdAt: {
                        lt: thirtyDaysAgo,
                    },
                },
            });
            logger_1.default.info(`Cleaned up ${deletedCount.count} inactive session records`);
        }
        catch (error) {
            logger_1.default.error("Inactive session cleanup failed:", error);
        }
    }));
    // Send reminder notifications - Every day at 09:00 (9 AM)
    node_cron_1.default.schedule("0 9 * * *", () => __awaiter(this, void 0, void 0, function* () {
        logger_1.default.info("Running reminder notifications job");
        try {
            // Get all bookings for today
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const bookings = yield prisma_1.prisma.booking.findMany({
                where: {
                    date: {
                        gte: today,
                        lt: tomorrow,
                    },
                    status: "PENDING",
                },
                include: {
                    serviceDetails: true,
                },
            });
            logger_1.default.info(`Found ${bookings.length} bookings to send reminders for`);
            // Send reminders (integrate with your notification system)
            for (const booking of bookings) {
                yield prisma_1.prisma.notifications.create({
                    data: {
                        receiverId: booking.userId,
                        title: "Booking Reminder",
                        body: `Your booking for ${booking.serviceDetails.name} is scheduled for today`,
                    },
                });
            }
            logger_1.default.info("Reminder notifications sent successfully");
        }
        catch (error) {
            logger_1.default.error("Reminder notifications failed:", error);
        }
    }));
    logger_1.default.info("All cron jobs initialized successfully");
}
/**
 * Validate cron expression
 */
function isValidCronExpression(expression) {
    return node_cron_1.default.validate(expression);
}
/**
 * Schedule a custom cron job
 */
function scheduleJob(expression, name, callback) {
    if (!isValidCronExpression(expression)) {
        logger_1.default.error(`Invalid cron expression: ${expression}`);
        return null;
    }
    logger_1.default.info(`Scheduling custom job: ${name}`);
    return node_cron_1.default.schedule(expression, () => __awaiter(this, void 0, void 0, function* () {
        logger_1.default.info(`Running custom job: ${name}`);
        try {
            yield callback();
            logger_1.default.info(`Custom job ${name} completed successfully`);
        }
        catch (error) {
            logger_1.default.error(`Custom job ${name} failed:`, error);
        }
    }));
}
