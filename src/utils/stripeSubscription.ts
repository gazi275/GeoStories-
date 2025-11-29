import ApiError from "../app/error/ApiErrors";
import { prisma } from "./prisma";
import { stripe } from "./stripe";
import { StatusCodes } from "http-status-codes";

/**
 * Create or update a subscription for a user
 * @param userId - User ID
 * @param subscriptionPlanId - Subscription plan ID from database
 * @param paymentMethodId - Payment method ID from Stripe
 * @returns Stripe subscription object
 */
export const createStripeSubscription = async (
  userId: string,
  subscriptionPlanId: string,
  paymentMethodId: string
) => {
  // Get user details
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { customerId: true, email: true, name: true },
  });

  if (!user) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }

  // Get subscription plan details
  const subscriptionPlan = await prisma.subscription.findUnique({
    where: { id: subscriptionPlanId },
  });

  if (!subscriptionPlan) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Subscription plan not found");
  }

  if (subscriptionPlan.status !== "ACTIVE") {
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      "Subscription plan is not active"
    );
  }

  let customerId = user.customerId;

  // If no Stripe customer exists, create one
  if (!customerId) {
    const stripeCustomer = await stripe.customers.create({
      email: user.email,
      name: user.name || undefined,
      metadata: {
        userId: userId,
      },
    });

    // Update user with customerId
    await prisma.user.update({
      where: { id: userId },
      data: { customerId: stripeCustomer.id },
    });

    customerId = stripeCustomer.id;
  }

  // Attach payment method to customer
  try {
    await stripe.paymentMethods.attach(paymentMethodId, {
      customer: customerId,
    });
  } catch (err: any) {
    if (err.code !== "resource_already_exists") {
      throw new ApiError(
        StatusCodes.BAD_REQUEST,
        `Failed to attach payment method: ${err.message}`
      );
    }
  }

  // Set as default payment method
  await stripe.customers.update(customerId, {
    invoice_settings: {
      default_payment_method: paymentMethodId,
    },
  });

  // Create Stripe subscription
  const stripeSubscription = await stripe.subscriptions.create({
    customer: customerId,
    items: [
      {
        price: subscriptionPlan.stripePriceId,
      },
    ],
    payment_settings: {
      payment_method_types: ["card"],
      save_default_payment_method: "on_subscription",
    },
    expand: ["latest_invoice.payment_intent"],
    metadata: {
      userId: userId,
      subscriptionPlanId: subscriptionPlanId,
    },
  });

  return stripeSubscription;
};

/**
 * Verify payment intent status
 * @param paymentIntentId - Payment Intent ID from Stripe
 * @returns Payment status
 */
export const verifyPaymentIntent = async (paymentIntentId: string) => {
  try {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    return {
      status: paymentIntent.status,
      isSuccessful: paymentIntent.status === "succeeded",
      amount: paymentIntent.amount / 100,
      currency: paymentIntent.currency,
      paymentMethod: paymentIntent.payment_method,
    };
  } catch (error: any) {
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      `Failed to verify payment: ${error.message}`
    );
  }
};

/**
 * Cancel a subscription
 * @param subscriptionId - Stripe subscription ID
 * @param cancelAtPeriodEnd - Cancel at the end of billing period
 * @returns Canceled subscription
 */
export const cancelStripeSubscription = async (
  subscriptionId: string,
  cancelAtPeriodEnd: boolean = false
) => {
  try {
    if (cancelAtPeriodEnd) {
      // Cancel at the end of the billing period
      const subscription = await stripe.subscriptions.update(subscriptionId, {
        cancel_at_period_end: true,
      });
      return subscription;
    } else {
      // Cancel immediately
      const subscription = await stripe.subscriptions.cancel(subscriptionId);
      return subscription;
    }
  } catch (error: any) {
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      `Failed to cancel subscription: ${error.message}`
    );
  }
};

/**
 * Update subscription plan
 * @param subscriptionId - Stripe subscription ID
 * @param newPriceId - New Stripe price ID
 * @returns Updated subscription
 */
export const updateStripeSubscription = async (
  subscriptionId: string,
  newPriceId: string
) => {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);

    const updatedSubscription = await stripe.subscriptions.update(
      subscriptionId,
      {
        items: [
          {
            id: subscription.items.data[0].id,
            price: newPriceId,
          },
        ],
        proration_behavior: "create_prorations",
      }
    );

    return updatedSubscription;
  } catch (error: any) {
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      `Failed to update subscription: ${error.message}`
    );
  }
};

/**
 * Get subscription details
 * @param subscriptionId - Stripe subscription ID
 * @returns Subscription details
 */
export const getStripeSubscription = async (subscriptionId: string) => {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
      expand: ["latest_invoice", "customer"],
    });

    const subscriptionData = subscription as any;

    return {
      id: subscription.id,
      status: subscription.status,
      currentPeriodStart: new Date((subscriptionData.current_period_start || 0) * 1000),
      currentPeriodEnd: new Date((subscriptionData.current_period_end || 0) * 1000),
      cancelAtPeriodEnd: subscriptionData.cancel_at_period_end || false,
      canceledAt: subscriptionData.canceled_at
        ? new Date(subscriptionData.canceled_at * 1000)
        : null,
    };
  } catch (error: any) {
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      `Failed to get subscription: ${error.message}`
    );
  }
};

/**
 * Create a Stripe Checkout Session for a subscription (recommended flow)
 * Frontend should redirect user to the returned session.url. Webhook will
 * pick up the subscription events and update the DB (see webhook service).
 *
 * @param userId - local user id
 * @param subscriptionPlanId - id from local `Subscription` table
 * @param successUrl - where Stripe should redirect after successful checkout
 * @param cancelUrl - where Stripe should redirect if user cancels
 */
export const createStripeCheckoutSession = async (
  userId: string,
  subscriptionPlanId: string,
  successUrl: string,
  cancelUrl: string
) => {
  // Find user and plan
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }

  // Check if user already has an active subscription
  const existingSubscription = await prisma.subscriptionUser.findUnique({
    where: { userId },
    include: { subscriptionPlan: true },
  });

  if (existingSubscription && existingSubscription.subscriptionStatus === "ACTIVE") {
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      "You already have an active subscription. Please cancel it before purchasing a new one."
    );
  }

  const subscriptionPlan = await prisma.subscription.findUnique({
    where: { id: subscriptionPlanId },
  });
  if (!subscriptionPlan) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Subscription plan not found");
  }

  // Create Stripe customer if not exists
  let customerId = user.customerId;
  if (!customerId) {
    const stripeCustomer = await stripe.customers.create({
      email: user.email,
      name: user.name || undefined,
      metadata: { userId },
    });
    await prisma.user.update({ where: { id: userId }, data: { customerId: stripeCustomer.id } });
    customerId = stripeCustomer.id;
  }

  // Create Checkout Session in subscription mode
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [
      {
        price: subscriptionPlan.stripePriceId,
        quantity: 1,
      },
    ],
    // Save user info for webhook mapping (session metadata)
    metadata: {
      userId,
      subscriptionPlanId,
    },
    // ✅ IMPORTANT: Also add metadata to the subscription itself
    subscription_data: {
      metadata: {
        userId,
        subscriptionPlanId,
      },
    },
    success_url: successUrl,
    cancel_url: cancelUrl,
    payment_method_types: ["card"],
  });

  return session;
};
