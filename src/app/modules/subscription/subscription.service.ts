import { Subscription } from "@prisma/client";
import { prisma } from "../../../utils/prisma";
import ApiError from "../../error/ApiErrors";
import { StatusCodes } from "http-status-codes";
import Stripe from "stripe";
import config from "../../../config";
import { stripe } from "../../../utils/stripe";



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

export const SubscriptionServices = {
  createSubscription,
  getAllSubscriptions,
  getSingleSubscription,
  updateSubscription,
  deleteSubscription,
};
