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
const bullmq_1 = require("bullmq");
const config_1 = __importDefault(require("../../../config"));
const logger_1 = __importDefault(require("../../logger"));
const index_1 = require("../index");
const connection = {
    host: config_1.default.REDIS_HOST,
    port: config_1.default.REDIS_PORT,
    password: config_1.default.REDIS_PASSWORD,
};
/**
 * User Events Worker
 * Handles user-related events: created, updated, deleted
 */
const userEventsWorker = new bullmq_1.Worker("user-events", (job) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, data } = job;
    logger_1.default.info(`Processing user event: ${name}`, { jobId: job.id });
    try {
        switch (name) {
            case "user.created":
                yield handleUserCreated(data);
                break;
            case "user.updated":
                yield handleUserUpdated(data);
                break;
            case "user.deleted":
                yield handleUserDeleted(data);
                break;
            default:
                logger_1.default.warn(`Unknown user event type: ${name}`);
        }
        logger_1.default.info(`User event processed successfully: ${name}`);
        return { success: true, event: name };
    }
    catch (error) {
        logger_1.default.error(`Error processing user event ${name}:`, error);
        throw error; // Will trigger retry
    }
}), {
    connection,
    concurrency: 5, // Process 5 jobs concurrently
    limiter: {
        max: 10, // Max 10 jobs
        duration: 1000, // per second
    },
});
/**
 * Handle user created event
 */
function handleUserCreated(data) {
    return __awaiter(this, void 0, void 0, function* () {
        logger_1.default.info("Sending welcome email for new user:", data.userId);
        // Send welcome email
        yield (0, index_1.addEmailJob)({
            to: data.email,
            subject: "Welcome to jayJulianpayne Platform! 🎉",
            html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Welcome ${data.name || "User"}! 🎉</h1>
                    </div>
                    <div class="content">
                        <h2>Thank you for joining jayJulianpayne!</h2>
                        <p>We're excited to have you on board. Here's what you can do next:</p>
                        <ul>
                            <li>✅ Complete your profile</li>
                            <li>📱 Enable notifications</li>
                            <li>🔍 Explore our services</li>
                            <li>📅 Book your first appointment</li>
                        </ul>
                        <p>If you have any questions, our support team is here to help!</p>
                        <a href="https://jayJulianpayne.com/dashboard" class="button">Get Started</a>
                    </div>
                    <div class="footer">
                        <p>© ${new Date().getFullYear()} jayJulianpayne. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `,
        });
        // Send welcome notification
        yield (0, index_1.addNotificationJob)({
            userId: data.userId,
            title: "Welcome to jayJulianpayne! 🎉",
            body: "Thanks for joining us. Let's get started!",
            data: {
                type: "welcome",
                action: "complete_profile",
            },
        });
    });
}
/**
 * Handle user updated event
 */
function handleUserUpdated(data) {
    return __awaiter(this, void 0, void 0, function* () {
        logger_1.default.info("User profile updated:", data.userId);
        // Track important changes
        if (data.changes.email) {
            logger_1.default.info(`User ${data.userId} changed email to: ${data.changes.email}`);
            // Could send verification email here
        }
        if (data.changes.role) {
            logger_1.default.info(`User ${data.userId} role changed to: ${data.changes.role}`);
            // Send notification about role change
        }
        // You can add analytics tracking here
        // await trackEvent('user_profile_updated', { userId: data.userId, changes: Object.keys(data.changes) });
    });
}
/**
 * Handle user deleted event
 */
function handleUserDeleted(data) {
    return __awaiter(this, void 0, void 0, function* () {
        logger_1.default.warn("User account deleted:", data.userId);
        // Send account deletion confirmation email
        yield (0, index_1.addEmailJob)({
            to: data.email,
            subject: "Account Deletion Confirmation",
            html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #e74c3c; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Account Deleted</h1>
                    </div>
                    <div class="content">
                        <h2>We're sorry to see you go</h2>
                        <p>Your account has been successfully deleted from our platform.</p>
                        <p>All your data has been removed according to our privacy policy.</p>
                        <p>If this was a mistake or you'd like to return, you can always create a new account.</p>
                        <p>We hope to see you again in the future!</p>
                    </div>
                    <div class="footer">
                        <p>© ${new Date().getFullYear()} jayJulianpayne. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `,
        });
        // Cleanup tasks can be added here:
        // - Remove from cache
        // - Cancel pending bookings
        // - Archive user data
    });
}
// Event handlers
userEventsWorker.on("completed", (job) => {
    logger_1.default.info(`User event job completed: ${job.id}`);
});
userEventsWorker.on("failed", (job, error) => {
    logger_1.default.error(`User event job failed: ${job === null || job === void 0 ? void 0 : job.id}`, error);
});
userEventsWorker.on("error", (error) => {
    logger_1.default.error("User events worker error:", error);
});
logger_1.default.info("✅ User events worker started");
exports.default = userEventsWorker;
