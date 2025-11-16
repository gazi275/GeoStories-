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
exports.generateDailyReports = generateDailyReports;
const logger_1 = __importDefault(require("../../logger"));
const prisma_1 = require("../../prisma");
/**
 * Generate daily reports for analytics
 */
function generateDailyReports() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            yesterday.setHours(0, 0, 0, 0);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            // Count new users registered yesterday
            const newUsers = yield prisma_1.prisma.user.count({
                where: {
                    createdAt: {
                        gte: yesterday,
                        lt: today,
                    },
                },
            });
            // Count bookings created yesterday
            const newBookings = yield prisma_1.prisma.booking.count({
                where: {
                    createdAt: {
                        gte: yesterday,
                        lt: today,
                    },
                },
            });
            // Count reviews submitted yesterday
            const newReviews = yield prisma_1.prisma.review.count({
                where: {
                    createdAt: {
                        gte: yesterday,
                        lt: today,
                    },
                },
            });
            logger_1.default.info("Daily Report Generated:", {
                date: yesterday.toISOString().split("T")[0],
                newUsers,
                newBookings,
                newReviews,
            });
            // You can store this in a DailyReport model or send to analytics service
        }
        catch (error) {
            logger_1.default.error("Error generating daily reports:", error);
            throw error;
        }
    });
}
