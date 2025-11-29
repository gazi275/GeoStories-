import { Subscription } from "@prisma/client";
import { prisma } from "../../../utils/prisma";
import ApiError from "../../error/ApiErrors";
import { StatusCodes } from "http-status-codes";
import Stripe from "stripe";
import config from "../../../config";
import { stripe } from "../../../utils/stripe";
import {
  createStripeSubscription,
  cancelStripeSubscription,
  updateStripeSubscription,
  getStripeSubscription,
  createStripeCheckoutSession,
} from "../../../utils/stripeSubscription";
import { addEmailJob, addNotificationJob } from "../../../utils/queue";


const createSubscription = async (payload: {
  name: string;
  price: number;
  discount?: number;
  description: string;
  currency: string;
  interval?: string;
}) => {
  try {
    // Calculate actual price after discount
    const discount = payload.discount || 0;
    const actualPrice = payload.price - (payload.price * discount / 100);

    // Create Stripe Product
    const stripeProduct = await stripe.products.create({
      name: payload.name,
      description: payload.description,
    });

    // Create Stripe Price with actual price
    const stripePrice = await stripe.prices.create({
      product: stripeProduct.id,
      unit_amount: Math.round(actualPrice * 100), // Convert to cents
      currency: payload.currency.toLowerCase(),
      recurring: payload.interval
        ? {
            interval: payload.interval as "day" | "week" | "month" | "year",
          }
        : undefined,
    });

    // Create subscription in database
    const subscription = await prisma.subscription.create({
      data: {
        name: payload.name,
        stripeProductId: stripeProduct.id,
        stripePriceId: stripePrice.id,
        price: payload.price,
        discount: discount,
        description: payload.description,
        currency: payload.currency,
        interval: payload.interval,
      },
    });

    // Calculate and return with actual price
    const actualPriceCalculated = subscription.price - (subscription.price * subscription.discount / 100);

    return {
      ...subscription,
      actualPrice: actualPriceCalculated,
    };
  } catch (error: any) {
    // If database creation fails, delete the Stripe product and price
    throw new ApiError(
      StatusCodes.INTERNAL_SERVER_ERROR,
      error.message || "Failed to create subscription"
    );
  }
};

const getAllSubscriptions = async (query: any) => {
  const page = parseInt(query.page as string) || 1;
  const limit = parseInt(query.limit as string) || 10;
  const skip = (page - 1) * limit;

  const subscriptions = await prisma.subscription.findMany({
    skip,
    take: limit,
    orderBy: {
      createdAt: "desc",
    },
  });

  // Add actualPrice to each subscription
  const subscriptionsWithActualPrice = subscriptions.map(sub => ({
    ...sub,
    actualPrice: sub.price - (sub.price * sub.discount / 100),
  }));

  const totalSubscriptions = await prisma.subscription.count();

  return {
    subscriptions: subscriptionsWithActualPrice,
    totalSubscriptions,
    currentPage: page,
    totalPages: Math.ceil(totalSubscriptions / limit),
  };
};

const getSingleSubscription = async (id: string) => {
  const subscription = await prisma.subscription.findUnique({
    where: { id },
    include: {
      SubscriptionUser: {
        include: {
          userDetails: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
        },
      },
    },
  });

  if (!subscription) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Subscription not found");
  }

  // Calculate actual price
  const actualPrice = subscription.price - (subscription.price * subscription.discount / 100);

  return {
    ...subscription,
    actualPrice,
  };
};

const updateSubscription = async (
  id: string,
  payload: Partial<{
    name: string;
    price: number;
    description: string;
    currency: string;
    interval: string;
    status: string;
    discount: number;
  }>
) => {
  const existingSubscription = await prisma.subscription.findUnique({
    where: { id },
  });

  if (!existingSubscription) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Subscription not found");
  }

  try {
    // Update Stripe Product if name or description changed
    if (payload.name || payload.description) {
      await stripe.products.update(existingSubscription.stripeProductId, {
        name: payload.name || existingSubscription.name,
        description: payload.description || existingSubscription.description,
      });
    }

    // If price, currency, or interval changed, create a new Stripe Price
    let newStripePriceId = existingSubscription.stripePriceId;
    if (payload.price || payload.currency || payload.interval || payload.discount) {
      const newStripePrice = await stripe.prices.create({
        product: existingSubscription.stripeProductId,
        unit_amount: Math.round((payload.discount || existingSubscription.discount) * 100),
        currency: (payload.currency || existingSubscription.currency).toLowerCase(),
        recurring: payload.interval || existingSubscription.interval
          ? {
              interval: (payload.interval || existingSubscription.interval) as "day" | "week" | "month" | "year",
            }
          : undefined,
      });
      newStripePriceId = newStripePrice.id;

      // Archive old price
      await stripe.prices.update(existingSubscription.stripePriceId, {
        active: false,
      });
    }

    // Update subscription in database
    const updatedSubscription = await prisma.subscription.update({
      where: { id },
      data: {
        name: payload.name,
        price: payload.price,
        description: payload.description,
        currency: payload.currency,
        interval: payload.interval,
        stripePriceId: newStripePriceId,
        status: payload.status as any,
      },
    });

    return updatedSubscription;
  } catch (error: any) {
    throw new ApiError(
      StatusCodes.INTERNAL_SERVER_ERROR,
      error.message || "Failed to update subscription"
    );
  }
};

const deleteSubscription = async (id: string) => {
  const subscription = await prisma.subscription.findUnique({
    where: { id },
    include: {
      SubscriptionUser: true,
    },
  });

  if (!subscription) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Subscription not found");
  }

  if (subscription.SubscriptionUser) {
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      "Cannot delete subscription with active users"
    );
  }

  try {
    // Archive Stripe Product and Price
    await stripe.products.update(subscription.stripeProductId, {
      active: false,
    });
    await stripe.prices.update(subscription.stripePriceId, {
      active: false,
    });

    // Delete from database
    await prisma.subscription.delete({
      where: { id },
    });

    return { message: "Subscription deleted successfully" };
  } catch (error: any) {
    throw new ApiError(
      StatusCodes.INTERNAL_SERVER_ERROR,
      error.message || "Failed to delete subscription"
    );
  }
};

// User subscribes to a plan
const purchaseSubscription = async (
  userId: string,
  subscriptionPlanId: string,
  paymentMethodId: string
) => {
  // Check if user already has an active subscription
  const existingSubscription = await prisma.subscriptionUser.findUnique({
    where: { userId },
    include: { subscriptionPlan: true },
  });

  if (existingSubscription && existingSubscription.subscriptionStatus === "ACTIVE") {
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      "You already have an active subscription"
    );
  }

  // Create Stripe subscription
  const stripeSubscription = await createStripeSubscription(
    userId,
    subscriptionPlanId,
    paymentMethodId
  );

  // Check payment status
  let paymentStatus = "unknown";
  if (stripeSubscription.latest_invoice) {
    const latestInvoice = stripeSubscription.latest_invoice as any;
    if (latestInvoice.payment_intent) {
      const paymentIntent = typeof latestInvoice.payment_intent === 'string' 
        ? await stripe.paymentIntents.retrieve(latestInvoice.payment_intent)
        : latestInvoice.payment_intent;
      
      paymentStatus = paymentIntent.status;
      
      if (paymentIntent.status !== "succeeded") {
        throw new ApiError(
          StatusCodes.PAYMENT_REQUIRED,
          "Payment failed. Please check your payment method."
        );
      }
    }
  }

  // Save subscription to database
  const subscriptionData = stripeSubscription as any;
  const subscriptionUser = await prisma.subscriptionUser.upsert({
    where: { userId },
    create: {
      userId,
      subscriptionPlanId,
      subscriptionId: stripeSubscription.id,
      paymentMethodId,
      subscriptionStatus: "ACTIVE",
      subscriptionStart: new Date((subscriptionData.current_period_start || 0) * 1000),
      subscriptionEnd: new Date((subscriptionData.current_period_end || 0) * 1000),
    },
    update: {
      subscriptionPlanId,
      subscriptionId: stripeSubscription.id,
      paymentMethodId,
      subscriptionStatus: "ACTIVE",
      subscriptionStart: new Date((subscriptionData.current_period_start || 0) * 1000),
      subscriptionEnd: new Date((subscriptionData.current_period_end || 0) * 1000),
    },
    include: {
      subscriptionPlan: true,
      userDetails: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
        },
      },
    },
  });

  // Update user subscription plan enum and isSubscribed
  await prisma.user.update({
    where: { id: userId },
    data: {
      subscriptionPlan: "PRO", // or based on plan type
      isSubscribed: true,
    },
  });

  // Send email notification
  const user = subscriptionUser.userDetails;
  if (user && user.email) {
    await addEmailJob({
      to: user.email,
      subject: "🎉 Subscription Activated Successfully!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4F46E5;">Welcome to Premium!</h2>
          <p>Dear ${user.name || "Valued Customer"},</p>
          <p>Your subscription to <strong>${subscriptionUser.subscriptionPlan.name}</strong> has been activated successfully!</p>
          
          <div style="background-color: #F3F4F6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Subscription Details:</h3>
            <p><strong>Plan:</strong> ${subscriptionUser.subscriptionPlan.name}</p>
            <p><strong>Price:</strong> $${subscriptionUser.subscriptionPlan.price} ${subscriptionUser.subscriptionPlan.currency.toUpperCase()}</p>
            <p><strong>Billing Cycle:</strong> ${subscriptionUser.subscriptionPlan.interval || "monthly"}</p>
            <p><strong>Start Date:</strong> ${new Date(subscriptionUser.subscriptionStart).toLocaleDateString()}</p>
            <p><strong>Next Billing:</strong> ${new Date(subscriptionUser.subscriptionEnd).toLocaleDateString()}</p>
          </div>

          <p>You now have access to all premium features!</p>
          <p>Thank you for subscribing!</p>
          
          <p style="color: #6B7280; font-size: 12px; margin-top: 30px;">
            If you have any questions, please contact our support team.
          </p>
        </div>
      `,
    });
  }

  // Send in-app notification
  await addNotificationJob({
    userId,
    title: "🎉 Subscription Activated!",
    body: `Your ${subscriptionUser.subscriptionPlan.name} subscription is now active. Enjoy premium features!`,
    data: {
      type: "SUBSCRIPTION_ACTIVATED",
      subscriptionId: subscriptionUser.id,
      planName: subscriptionUser.subscriptionPlan.name,
    },
  });

  return {
    subscription: subscriptionUser,
    paymentStatus: paymentStatus,
    message: "Subscription activated successfully",
  };
};

// Get user's active subscription
const getMySubscription = async (userId: string) => {
  const subscription = await prisma.subscriptionUser.findUnique({
    where: { userId },
    include: {
      subscriptionPlan: true,
    },
  });

  if (!subscription) {
    return null;
  }

  // Get latest Stripe subscription status
  const stripeSubscription = await getStripeSubscription(
    subscription.subscriptionId
  );

  return {
    ...subscription,
    stripeStatus: stripeSubscription.status,
    currentPeriodEnd: stripeSubscription.currentPeriodEnd,
    cancelAtPeriodEnd: stripeSubscription.cancelAtPeriodEnd,
  };
};

// Cancel user subscription
const cancelMySubscription = async (
  userId: string,
  cancelAtPeriodEnd: boolean = true
) => {
  const subscription = await prisma.subscriptionUser.findUnique({
    where: { userId },
  });

  if (!subscription) {
    throw new ApiError(StatusCodes.NOT_FOUND, "No active subscription found");
  }

  // Cancel in Stripe
  await cancelStripeSubscription(
    subscription.subscriptionId,
    cancelAtPeriodEnd
  );

  // Update database
  const updatedSubscription = await prisma.subscriptionUser.update({
    where: { userId },
    data: {
      subscriptionStatus: cancelAtPeriodEnd ? "ACTIVE" : "CANCELLED",
    },
    include: {
      subscriptionPlan: true,
    },
  });

  // Update user subscription plan if canceled immediately
  if (!cancelAtPeriodEnd) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        subscriptionPlan: "EXPIRED",
        isSubscribed: false,
      },
    });
  }

  return {
    subscription: updatedSubscription,
    message: cancelAtPeriodEnd
      ? "Subscription will be canceled at the end of billing period"
      : "Subscription canceled immediately",
  };
};

// Change subscription plan
const changeSubscriptionPlan = async (
  userId: string,
  newSubscriptionPlanId: string
) => {
  const currentSubscription = await prisma.subscriptionUser.findUnique({
    where: { userId },
    include: { subscriptionPlan: true },
  });

  if (!currentSubscription) {
    throw new ApiError(StatusCodes.NOT_FOUND, "No active subscription found");
  }

  const newPlan = await prisma.subscription.findUnique({
    where: { id: newSubscriptionPlanId },
  });

  if (!newPlan) {
    throw new ApiError(StatusCodes.NOT_FOUND, "New subscription plan not found");
  }

  // Update in Stripe
  await updateStripeSubscription(
    currentSubscription.subscriptionId,
    newPlan.stripePriceId
  );

  // Update in database
  const updatedSubscription = await prisma.subscriptionUser.update({
    where: { userId },
    data: {
      subscriptionPlanId: newSubscriptionPlanId,
    },
    include: {
      subscriptionPlan: true,
    },
  });

  return {
    subscription: updatedSubscription,
    message: "Subscription plan updated successfully",
  };
};

// Get all subscribed users (Admin only)
const getAllSubscribedUsers = async (page: number = 1, limit: number = 10, status?: "ACTIVE" | "CANCELLED") => {
  const skip = (page - 1) * limit;

  // Build where clause
  const whereClause: any = {};
  if (status) {
    whereClause.subscriptionStatus = status;
  }

  // Get total count
  const total = await prisma.subscriptionUser.count({ where: whereClause });

  // Get subscribed users with details
  const subscribedUsers = await prisma.subscriptionUser.findMany({
    where: whereClause,
    skip,
    take: limit,
    orderBy: {
      createdAt: "desc",
    },
    include: {
      userDetails: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          subscriptionPlan: true,
          isSubscribed: true,
        },
      },
      subscriptionPlan: {
        select: {
          id: true,
          name: true,
          price: true,
          currency: true,
          interval: true,
          description: true,
        },
      },
    },
  });

  return {
    data: subscribedUsers,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const SubscriptionServices = {
  createSubscription,
  getAllSubscriptions,
  getSingleSubscription,
  updateSubscription,
  deleteSubscription,
  purchaseSubscription,
  createCheckoutSession: async (
    userId: string,
    subscriptionPlanId: string,
    successUrl?: string,
    cancelUrl?: string
  ) => {
    // Use provided URLs or fallback to config defaults
    const defaultSuccessUrl = successUrl || config.STRIPE_SUCCESS_URL;
    const defaultCancelUrl = cancelUrl || config.STRIPE_CANCEL_URL;
    
    const session = await createStripeCheckoutSession(
      userId,
      subscriptionPlanId,
      defaultSuccessUrl,
      defaultCancelUrl
    );

    return session;
  },
  getMySubscription,
  cancelMySubscription,
  changeSubscriptionPlan,
  getAllSubscribedUsers,
};
