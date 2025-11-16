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
exports.createStripeConnectAccount = void 0;
const http_status_codes_1 = require("http-status-codes");
const stripe_1 = require("../../config/stripe");
const prisma_1 = require("../../utils/prisma");
const ApiErrors_1 = __importDefault(require("../error/ApiErrors"));
const StripeConnectAccEmail_1 = require("./StripeConnectAccEmail");
const createStripeConnectAccount = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma_1.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
        throw new ApiErrors_1.default(404, "User not found!");
    }
    if ((user === null || user === void 0 ? void 0 : user.connectAccountId) === null && (user === null || user === void 0 ? void 0 : user.email)) {
        const stripeAccount = yield stripe_1.stripe.accounts.create({
            type: "express",
            country: "US",
            email: user === null || user === void 0 ? void 0 : user.email,
            metadata: {
                userId: userId,
            },
            capabilities: {
                card_payments: { requested: true },
                transfers: { requested: true },
            },
        });
        if (!stripeAccount || !stripeAccount.id) {
            throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.INTERNAL_SERVER_ERROR, "Failed to create a Stripe account");
        }
        let updateUser = yield prisma_1.prisma.user.update({
            where: {
                id: userId,
            },
            data: {
                connectAccountId: stripeAccount.id,
            },
        });
        (0, StripeConnectAccEmail_1.StripeConnectAccEmail)(updateUser);
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.EXPECTATION_FAILED, "We sent you an onboarding URL. Please check your email.");
    }
    else if (user === null || user === void 0 ? void 0 : user.connectAccountId) {
        const isAccount = yield stripe_1.stripe.accounts.retrieve(user === null || user === void 0 ? void 0 : user.connectAccountId);
        if (!isAccount.details_submitted || !isAccount.charges_enabled) {
            yield (0, StripeConnectAccEmail_1.StripeConnectAccEmail)(user);
            throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.EXPECTATION_FAILED, "We sent you an onboarding URL, Please check your email. If you face any issues, please contact support.");
        }
    }
});
exports.createStripeConnectAccount = createStripeConnectAccount;
