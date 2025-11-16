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
exports.createStripeCustomerAcc = void 0;
const http_status_codes_1 = require("http-status-codes");
const stripe_1 = require("../../config/stripe");
const ApiErrors_1 = __importDefault(require("../error/ApiErrors"));
const prisma_1 = require("../../utils/prisma");
const createStripeCustomerAcc = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const stripeCustomer = yield stripe_1.stripe.customers.create({
        email: payload.email.trim(),
        name: payload.name || undefined,
        phone: payload.phone || undefined,
        metadata: {
            userId: payload.id, // Custom internal user ID
            role: payload.role || "USER", // Add any useful info
        },
    });
    if (!stripeCustomer.id) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.EXPECTATION_FAILED, "Failed to create a Stripe customer");
    }
    yield prisma_1.prisma.user.update({
        where: {
            id: payload.id,
        },
        data: {
            customerId: stripeCustomer.id,
        },
    });
    return;
});
exports.createStripeCustomerAcc = createStripeCustomerAcc;
