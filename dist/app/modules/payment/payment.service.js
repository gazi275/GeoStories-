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
exports.paymentService = void 0;
const http_status_codes_1 = require("http-status-codes");
const prisma_1 = require("../../../utils/prisma");
const ApiErrors_1 = __importDefault(require("../../error/ApiErrors"));
const stripe_1 = require("../../../config/stripe");
const createStripeCustomerAcc_1 = require("../../helper/createStripeCustomerAcc");
const createIntentInStripe = (payload, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const findUser = yield prisma_1.prisma.user.findUnique({ where: { id: userId } });
    if ((findUser === null || findUser === void 0 ? void 0 : findUser.customerId) === null) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User not found!");
    }
    yield stripe_1.stripe.paymentMethods.attach(payload.paymentMethodId, {
        customer: (findUser === null || findUser === void 0 ? void 0 : findUser.customerId) || "",
    });
    const payment = yield stripe_1.stripe.paymentIntents.create({
        amount: Math.round(payload.amount * 100),
        currency: (payload === null || payload === void 0 ? void 0 : payload.paymentMethod) || "usd",
        payment_method: payload.paymentMethodId,
        customer: findUser === null || findUser === void 0 ? void 0 : findUser.customerId,
        confirm: true,
        automatic_payment_methods: {
            enabled: true,
            allow_redirects: "never",
        },
    });
    console.log(payment);
    if (payment.status !== "succeeded") {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Payment failed");
    }
    yield prisma_1.prisma.payment.create({
        data: {
            userId: userId,
            amount: payload.amount,
            paymentMethod: payload.paymentMethod,
            serviceId: payload.bookId,
        },
    });
    const completePayment = yield prisma_1.prisma.booking.update({
        where: {
            id: payload.bookId,
        },
        data: {
            isPaid: true,
        },
    });
    return completePayment;
});
const saveCardInStripe = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma_1.prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) {
        throw new ApiErrors_1.default(404, "User not found!");
    }
    const { paymentMethodId, cardholderName } = payload;
    let customerId = user.customerId;
    if (!customerId) {
        const customer = yield stripe_1.stripe.customers.create({
            email: user.email,
            payment_method: paymentMethodId,
            invoice_settings: {
                default_payment_method: paymentMethodId,
            },
        });
        customerId = customer.id;
        yield prisma_1.prisma.user.update({
            where: { id: payload.userId },
            data: { customerId },
        });
    }
    const paymentMethods = yield stripe_1.stripe.paymentMethods.list({
        customer: customerId,
        type: "card",
    });
    const newCard = yield stripe_1.stripe.paymentMethods.retrieve(paymentMethodId);
    const existingCard = paymentMethods.data.find((card) => card.card.last4 === newCard.card.last4);
    if (existingCard) {
        throw new ApiErrors_1.default(409, "This card is already saved.");
    }
    else {
        yield stripe_1.stripe.paymentMethods.attach(paymentMethodId, {
            customer: customerId,
        });
        yield stripe_1.stripe.paymentMethods.update(paymentMethodId, {
            billing_details: {
                name: cardholderName,
            },
        });
        return {
            message: "Customer created and card saved successfully",
        };
    }
});
const getSaveCardsFromStripe = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma_1.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
        throw new ApiErrors_1.default(404, "User not found!");
    }
    const saveCard = yield stripe_1.stripe.paymentMethods.list({
        customer: (user === null || user === void 0 ? void 0 : user.customerId) || "",
        type: "card",
    });
    const cardDetails = saveCard.data.map((card) => {
        var _a, _b, _c, _d, _e, _f;
        return {
            id: card.id,
            brand: (_a = card.card) === null || _a === void 0 ? void 0 : _a.brand,
            last4: (_b = card.card) === null || _b === void 0 ? void 0 : _b.last4,
            type: ((_d = (_c = card.card) === null || _c === void 0 ? void 0 : _c.checks) === null || _d === void 0 ? void 0 : _d.cvc_check) === "pass" ? "valid" : "invalid",
            exp_month: (_e = card.card) === null || _e === void 0 ? void 0 : _e.exp_month,
            exp_year: (_f = card.card) === null || _f === void 0 ? void 0 : _f.exp_year,
            billing_details: card.billing_details,
        };
    });
    return cardDetails;
});
const deleteCardFromStripe = (userId, last4) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma_1.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
        throw new ApiErrors_1.default(404, "User not found!");
    }
    if (!user.customerId) {
        throw new ApiErrors_1.default(404, "Card is not saved");
    }
    const paymentMethods = yield stripe_1.stripe.paymentMethods.list({
        customer: user.customerId,
        type: "card",
    });
    const card = paymentMethods.data.find((card) => card.card.last4 === last4);
    if (!card) {
        throw new ApiErrors_1.default(404, "Card not found!");
    }
    yield stripe_1.stripe.paymentMethods.detach(card.id);
});
const splitPaymentFromStripe = (payload, id) => __awaiter(void 0, void 0, void 0, function* () {
    const finderUser = yield prisma_1.prisma.user.findUnique({
        where: { id: payload.providerId },
    });
    if ((finderUser === null || finderUser === void 0 ? void 0 : finderUser.connectAccountId) === null) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User not found!");
    }
    const payment = yield stripe_1.stripe.paymentIntents.create({
        amount: Math.round(payload.amount * 100),
        currency: (payload === null || payload === void 0 ? void 0 : payload.paymentMethod) || "usd",
        payment_method: payload.paymentMethodId,
        confirm: true,
        payment_method_types: ["card"], // 🔥 Important: to avoid auto-redirects or default behavior
        application_fee_amount: Math.round(payload.amount * 0.05 * 100), // $7 in cents
        transfer_data: {
            destination: finderUser === null || finderUser === void 0 ? void 0 : finderUser.connectAccountId,
        },
    });
    if (payment.status !== "succeeded") {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Payment failed!");
    }
    yield prisma_1.prisma.payment.create({
        data: {
            userId: id,
            amount: payload.amount,
            paymentMethod: payload.paymentMethod,
            serviceId: payload.bookingId,
        },
    });
    yield prisma_1.prisma.booking.update({
        where: {
            id: payload.bookingId,
        },
        data: {
            isPaid: true,
        },
    });
});
const transferAmountFromStripe = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const transfer = yield stripe_1.stripe.transfers.create({
        amount: Math.round(payload.amount * 0.92 * 100),
        currency: "usd",
        destination: payload.connectAccountId, // Connect account ID
        source_type: "card",
    });
    return transfer;
});
const refundPaymentFromStripe = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const findPayment = yield prisma_1.prisma.payment.findUnique({
        where: {
            serviceId: id,
        },
    });
    if (!findPayment) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Payment not found!");
    }
    const payment = yield stripe_1.stripe.refunds.create({
        payment_intent: (findPayment === null || findPayment === void 0 ? void 0 : findPayment.paymentId) || "",
        amount: Math.round(findPayment.amount * 100), // Amount in cents
    });
    return payment;
});
const subscribeToPlanFromStripe = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const findUser = yield prisma_1.prisma.user.findUnique({
        where: {
            id: payload.userId,
        },
    });
    if (!findUser) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User not found!");
    }
    if ((findUser === null || findUser === void 0 ? void 0 : findUser.customerId) === null) {
        yield (0, createStripeCustomerAcc_1.createStripeCustomerAcc)(findUser);
    }
    const findSubscription = yield prisma_1.prisma.subscription.findUnique({
        where: {
            id: payload.subscriptionId,
        },
    });
    if (!findSubscription) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Subscription not found!");
    }
    yield stripe_1.stripe.paymentMethods.attach(payload.paymentMethodId, {
        customer: findUser.customerId,
    });
    yield stripe_1.stripe.customers.update(findUser.customerId, {
        invoice_settings: {
            default_payment_method: payload.paymentMethodId,
        },
    });
    const purchasePlan = (yield stripe_1.stripe.subscriptions.create({
        customer: findUser.customerId,
        items: [{ price: findSubscription.stripePriceId }],
    }));
    const subscriptionItem = purchasePlan.items.data[0];
    const updateUserPlan = yield prisma_1.prisma.subscriptionUser.upsert({
        where: {
            userId: payload.userId,
        },
        update: {
            subscriptionPlanId: payload === null || payload === void 0 ? void 0 : payload.subscriptionId, // or map to your internal plan name
            subscriptionId: purchasePlan === null || purchasePlan === void 0 ? void 0 : purchasePlan.id,
            subscriptionStatus: purchasePlan.status,
            subscriptionStart: new Date(subscriptionItem.current_period_start * 1000),
            subscriptionEnd: new Date(subscriptionItem.current_period_end * 1000),
        },
        create: {
            userId: payload.userId,
            subscriptionPlanId: payload === null || payload === void 0 ? void 0 : payload.subscriptionId, // or map to your internal plan name
            subscriptionId: purchasePlan === null || purchasePlan === void 0 ? void 0 : purchasePlan.id,
            subscriptionStatus: purchasePlan.status,
            subscriptionStart: new Date(subscriptionItem.current_period_start * 1000),
            subscriptionEnd: new Date(subscriptionItem.current_period_end * 1000),
        },
    });
    //   await prisma.user.update({
    //     where: {
    //       id: payload.userId,
    //     },
    //     data: {
    //       subscriptionPlan:
    //         findSubscription.name.split(" ")[0] == "Basic" ? "BASIC" : "PRO",
    //     },
    //   });
    return updateUserPlan;
});
const cancelSubscriptionFromStripe = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const findUser = yield prisma_1.prisma.user.findUnique({
        where: {
            id: payload.userId,
        },
        include: {
            SubscriptionUser: true, // assuming relation name is `subscriptionDetails`
        },
    });
    if (!findUser) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User not found!");
    }
    if (!((_a = findUser.SubscriptionUser) === null || _a === void 0 ? void 0 : _a.subscriptionId)) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "User does not have an active subscription!");
    }
    // Cancel the subscription at Stripe
    const cancelledSubscription = yield stripe_1.stripe.subscriptions.update((_b = findUser.SubscriptionUser) === null || _b === void 0 ? void 0 : _b.subscriptionId, {
        cancel_at_period_end: true, // Cancels at end of current billing period
    });
    // Update DB with status
    const updateUserSubscription = yield prisma_1.prisma.subscriptionUser.update({
        where: {
            userId: payload.userId,
        },
        data: {
            subscriptionStatus: cancelledSubscription.status, // should be "active" but set to cancel later
        },
    });
    return cancelledSubscription;
});
exports.paymentService = {
    createIntentInStripe,
    saveCardInStripe,
    getSaveCardsFromStripe,
    deleteCardFromStripe,
    splitPaymentFromStripe,
    transferAmountFromStripe,
    refundPaymentFromStripe,
    subscribeToPlanFromStripe,
    cancelSubscriptionFromStripe,
};
