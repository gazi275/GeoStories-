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
exports.webHookService = void 0;
const stripe_1 = require("../../../config/stripe");
const prisma_1 = require("../../../utils/prisma");
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
exports.webHookService = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f, _g;
    const sig = req.headers["stripe-signature"];
    let event;
    try {
        // Construct the event with raw body parsing
        event = stripe_1.stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    }
    catch (err) {
        console.error("\u26a0\ufe0f Webhook signature verification failed:", err.message);
        res.status(400).send(`Webhook Error: ${err.message}`);
        return;
    }
    switch (event.type) {
        case "customer.subscription.created":
        case "customer.subscription.updated":
        case "customer.subscription.deleted": {
            const subscription = event.data.object;
            if (!((_a = subscription.metadata) === null || _a === void 0 ? void 0 : _a.userId)) {
                res.status(400).send("Missing userId in metadata");
                return;
            }
            // Upsert subscription user info
            yield prisma_1.prisma.subscriptionUser.upsert({
                where: { userId: subscription.metadata.userId },
                update: {
                    subscriptionStatus: subscription.status,
                    subscriptionStart: new Date(subscription.billing_cycle_anchor * 1000),
                    subscriptionEnd: new Date(subscription.items.data[0].current_period_end * 1000),
                    subscriptionId: subscription.id,
                    subscriptionPlanId: ((_d = (_c = (_b = subscription.items) === null || _b === void 0 ? void 0 : _b.data[0]) === null || _c === void 0 ? void 0 : _c.plan) === null || _d === void 0 ? void 0 : _d.id) || "",
                },
                create: {
                    userId: subscription.metadata.userId,
                    subscriptionStatus: subscription.status,
                    subscriptionStart: new Date(subscription.items.data[0].current_period_start * 1000),
                    subscriptionEnd: new Date(subscription.items.data[0].current_period_end * 1000),
                    subscriptionPlanId: ((_g = (_f = (_e = subscription.items) === null || _e === void 0 ? void 0 : _e.data[0]) === null || _f === void 0 ? void 0 : _f.plan) === null || _g === void 0 ? void 0 : _g.id) || "",
                    subscriptionId: subscription.id,
                },
            });
            // await prisma.payment.create({
            //   data: {
            //     serviceId: subscription.metadata.userId,
            //     paymentId: subscription.latest_invoice?.payment_intent as string,
            //     amount: subscription.latest_invoice?.amount_due as number,
            //     status: subscription.latest_invoice?.status as string,
            //   },
            // });
            break;
        }
        case "invoice.payment_failed": {
            const invoice = event.data.object;
            console.warn("⚠️ Payment failed for invoice:", invoice.id);
            break;
        }
        default:
            console.log(`Unhandled event type: ${event.type}`);
    }
    // ✅ Always end the response without returning it
    res.status(200).json({ received: true });
}));
