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
exports.StripeOneTimePayment = void 0;
const ApiErrors_1 = __importDefault(require("../app/error/ApiErrors"));
const prisma_1 = require("./prisma");
const stripe_1 = require("./stripe");
/**
 * One-time payment that supports both new and reused PaymentMethods.
 */
const StripeOneTimePayment = (amountToBePaid, userId, paymentMethod) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma_1.prisma.user.findUnique({
        where: { id: userId },
        select: { customerId: true },
    });
    if (!user) {
        throw new ApiErrors_1.default(404, "User not found");
    }
    let customer = user.customerId;
    // If no customerId exists, create a new customer and update DB
    if (!customer) {
        const createdCustomer = yield stripe_1.stripe.customers.create({
            metadata: { userId },
        });
        yield prisma_1.prisma.user.update({
            where: { id: userId },
            data: { customerId: createdCustomer.id },
        });
        customer = createdCustomer.id; // <-- assign here
    }
    // 2. Try attaching the payment method to the customer (will fail silently if already attached)
    try {
        yield stripe_1.stripe.paymentMethods.attach(paymentMethod, {
            customer,
        });
    }
    catch (err) {
        if (err.code !== "resource_already_exists") {
            throw err;
        }
    }
    // 3. Create the PaymentIntent for that customer
    const paymentIntent = yield stripe_1.stripe.paymentIntents.create({
        amount: Math.round(amountToBePaid * 100), // Stripe uses cents
        currency: "usd",
        customer,
        metadata: { userId },
        automatic_payment_methods: {
            allow_redirects: "never",
            enabled: true,
        },
    });
    // 4. Confirm the payment
    const confirmedPayment = yield stripe_1.stripe.paymentIntents.confirm(paymentIntent.id, {
        payment_method: paymentMethod,
    });
    return confirmedPayment;
});
exports.StripeOneTimePayment = StripeOneTimePayment;
