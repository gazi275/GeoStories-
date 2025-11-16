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
exports.startSubscriptionExpiryCron = void 0;
// cron/expireSubscriptions.ts
const node_cron_1 = __importDefault(require("node-cron"));
const prisma_1 = require("../../utils/prisma");
// Export a function to initialize the cron job
const startSubscriptionExpiryCron = () => {
    // Run every day at 2:00 AM
    node_cron_1.default.schedule("0 2 * * *", () => __awaiter(void 0, void 0, void 0, function* () {
        console.log("🔁 Running subscription expiry checker...");
        const today = new Date();
        const expiredSubscriptions = yield prisma_1.prisma.subscriptionUser.findMany({
            where: {
                subscriptionEnd: {
                    lt: today,
                },
                subscriptionStatus: {
                    not: "active",
                },
            },
            include: {
                userDetails: true,
            },
        });
        if (expiredSubscriptions.length === 0) {
            console.log("✅ No expired subscriptions found.");
            return;
        }
        for (const sub of expiredSubscriptions) {
            // Update user status to BLOCKED or change plan to "EXPIRED"
            yield prisma_1.prisma.user.update({
                where: { id: sub.userId },
                data: {
                    status: "BLOCKED", // Or your logic
                },
            });
            // Update subscription status
            yield prisma_1.prisma.subscriptionUser.update({
                where: { id: sub.id },
                data: { subscriptionStatus: "CANCELLED" },
            });
        }
    }));
};
exports.startSubscriptionExpiryCron = startSubscriptionExpiryCron;
