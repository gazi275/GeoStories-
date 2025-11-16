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
const prisma_1 = require("../../prisma");
const index_1 = require("../index");
const connection = {
    host: config_1.default.REDIS_HOST,
    port: config_1.default.REDIS_PORT,
    password: config_1.default.REDIS_PASSWORD,
};
/**
 * Booking Events Worker
 * Handles booking-related events: created, updated, cancelled
 */
const bookingEventsWorker = new bullmq_1.Worker("booking-events", (job) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, data } = job;
    logger_1.default.info(`Processing booking event: ${name}`, { jobId: job.id });
    try {
        switch (name) {
            case "booking.created":
                yield handleBookingCreated(data);
                break;
            case "booking.updated":
                yield handleBookingUpdated(data);
                break;
            case "booking.cancelled":
                yield handleBookingCancelled(data);
                break;
            default:
                logger_1.default.warn(`Unknown booking event type: ${name}`);
        }
        logger_1.default.info(`Booking event processed successfully: ${name}`);
        return { success: true, event: name };
    }
    catch (error) {
        logger_1.default.error(`Error processing booking event ${name}:`, error);
        throw error;
    }
}), {
    connection,
    concurrency: 5,
    limiter: {
        max: 10,
        duration: 1000,
    },
});
/**
 * Handle booking created event
 */
function handleBookingCreated(data) {
    return __awaiter(this, void 0, void 0, function* () {
        logger_1.default.info("Booking created:", data.bookingId);
        try {
            // Fetch booking details
            const booking = yield prisma_1.prisma.booking.findUnique({
                where: { id: data.bookingId },
                include: {
                    serviceDetails: true,
                },
            });
            if (!booking) {
                logger_1.default.error("Booking not found:", data.bookingId);
                return;
            }
            const user = yield prisma_1.prisma.user.findUnique({
                where: { id: data.userId },
            });
            if (!user) {
                logger_1.default.error("User not found:", data.userId);
                return;
            }
            // Send confirmation email
            yield (0, index_1.addEmailJob)({
                to: user.email,
                subject: "Booking Confirmation - " + booking.serviceDetails.name,
                html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                        .content { background: #f9f9f9; padding: 30px; }
                        .booking-details { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
                        .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
                        .label { font-weight: bold; color: #667eea; }
                        .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>✅ Booking Confirmed!</h1>
                        </div>
                        <div class="content">
                            <p>Hi ${user.name || "there"},</p>
                            <p>Your booking has been successfully confirmed. Here are the details:</p>
                            
                            <div class="booking-details">
                                <div class="detail-row">
                                    <span class="label">Service:</span>
                                    <span>${booking.serviceDetails.name}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="label">Date:</span>
                                    <span>${booking.date.toLocaleDateString()}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="label">Location:</span>
                                    <span>${booking.location}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="label">Status:</span>
                                    <span>${booking.status}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="label">Booking ID:</span>
                                    <span>${booking.id}</span>
                                </div>
                            </div>

                            <p>We'll send you a reminder before your appointment.</p>
                            <a href="https://jayJulianpayne.com/bookings/${booking.id}" class="button">View Booking</a>
                        </div>
                    </div>
                </body>
                </html>
            `,
            });
            // Send notification
            yield (0, index_1.addNotificationJob)({
                userId: data.userId,
                title: "Booking Confirmed! 🎉",
                body: `Your booking for ${booking.serviceDetails.name} on ${booking.date.toLocaleDateString()} is confirmed.`,
                data: {
                    type: "booking_confirmed",
                    bookingId: data.bookingId,
                    action: "view_booking",
                },
            });
        }
        catch (error) {
            logger_1.default.error("Error handling booking.created:", error);
            throw error;
        }
    });
}
/**
 * Handle booking updated event
 */
function handleBookingUpdated(data) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        logger_1.default.info("Booking updated:", data.bookingId);
        try {
            const user = yield prisma_1.prisma.user.findUnique({
                where: { id: data.userId },
            });
            if (!user)
                return;
            const booking = yield prisma_1.prisma.booking.findUnique({
                where: { id: data.bookingId },
                include: { serviceDetails: true },
            });
            if (!booking)
                return;
            // Send status update notification
            yield (0, index_1.addNotificationJob)({
                userId: data.userId,
                title: "Booking Status Updated",
                body: `Your booking for ${booking.serviceDetails.name} is now ${data.status}`,
                data: {
                    type: "booking_updated",
                    bookingId: data.bookingId,
                    status: data.status,
                },
            });
            // Send email for important status changes
            if (data.status === "CONFIRMED" || data.status === "COMPLETED") {
                yield (0, index_1.addEmailJob)({
                    to: user.email,
                    subject: `Booking ${data.status} - ${booking.serviceDetails.name}`,
                    html: `
                    <h2>Booking Status Update</h2>
                    <p>Hi ${user.name || "there"},</p>
                    <p>Your booking for <strong>${booking.serviceDetails.name}</strong> has been ${(_a = data.status) === null || _a === void 0 ? void 0 : _a.toLowerCase()}.</p>
                    <p><strong>Booking ID:</strong> ${booking.id}</p>
                    <p><strong>Date:</strong> ${booking.date.toLocaleDateString()}</p>
                    ${data.status === "COMPLETED" ? "<p>Thank you for using our service! We'd love to hear your feedback.</p>" : ""}
                `,
                });
            }
        }
        catch (error) {
            logger_1.default.error("Error handling booking.updated:", error);
            throw error;
        }
    });
}
/**
 * Handle booking cancelled event
 */
function handleBookingCancelled(data) {
    return __awaiter(this, void 0, void 0, function* () {
        logger_1.default.info("Booking cancelled:", data.bookingId);
        try {
            const user = yield prisma_1.prisma.user.findUnique({
                where: { id: data.userId },
            });
            if (!user)
                return;
            const booking = yield prisma_1.prisma.booking.findUnique({
                where: { id: data.bookingId },
                include: { serviceDetails: true },
            });
            if (!booking)
                return;
            yield (0, index_1.addEmailJob)({
                to: user.email,
                subject: "Booking Cancelled - " + booking.serviceDetails.name,
                html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: #e74c3c; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                        .booking-details { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>❌ Booking Cancelled</h1>
                        </div>
                        <div class="content">
                            <p>Hi ${user.name || "there"},</p>
                            <p>Your booking has been cancelled.</p>
                            
                            <div class="booking-details">
                                <p><strong>Service:</strong> ${booking.serviceDetails.name}</p>
                                <p><strong>Date:</strong> ${booking.date.toLocaleDateString()}</p>
                                <p><strong>Booking ID:</strong> ${booking.id}</p>
                                ${data.reason ? `<p><strong>Reason:</strong> ${data.reason}</p>` : ""}
                            </div>

                            <p>If you have any questions, please contact our support team.</p>
                            <p>We hope to serve you again soon!</p>
                        </div>
                    </div>
                </body>
                </html>
            `,
            });
            yield (0, index_1.addNotificationJob)({
                userId: data.userId,
                title: "Booking Cancelled",
                body: data.reason || `Your booking for ${booking.serviceDetails.name} has been cancelled.`,
                data: {
                    type: "booking_cancelled",
                    bookingId: data.bookingId,
                },
            });
        }
        catch (error) {
            logger_1.default.error("Error handling booking.cancelled:", error);
            throw error;
        }
    });
}
// Event handlers
bookingEventsWorker.on("completed", (job) => {
    logger_1.default.info(`Booking event job completed: ${job.id}`);
});
bookingEventsWorker.on("failed", (job, error) => {
    logger_1.default.error(`Booking event job failed: ${job === null || job === void 0 ? void 0 : job.id}`, error);
});
bookingEventsWorker.on("error", (error) => {
    logger_1.default.error("Booking events worker error:", error);
});
logger_1.default.info("✅ Booking events worker started");
exports.default = bookingEventsWorker;
