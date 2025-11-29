import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import { SubscriptionServices } from "./subscription.service";
import sendResponse from "../../middleware/sendResponse";
import { StatusCodes } from "http-status-codes";

const createSubscription = catchAsync(async (req: Request, res: Response) => {
  const result = await SubscriptionServices.createSubscription(req.body);
  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    message: "Subscription created successfully with Stripe integration",
    data: result,
    success: true,
  });
});

const getAllSubscriptions = catchAsync(async (req: Request, res: Response) => {
  const result = await SubscriptionServices.getAllSubscriptions(req.query);
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    message: "Subscriptions retrieved successfully",
    data: result,
    success: true,
  });
});

const getSingleSubscription = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await SubscriptionServices.getSingleSubscription(id);
    sendResponse(res, {
      statusCode: StatusCodes.OK,
      message: "Subscription retrieved successfully",
      data: result,
      success: true,
    });
  }
);

const updateSubscription = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await SubscriptionServices.updateSubscription(id, req.body);
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    message: "Subscription updated successfully",
    data: result,
    success: true,
  });
});

const deleteSubscription = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await SubscriptionServices.deleteSubscription(id);
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    message: "Subscription deleted successfully",
    data: result,
    success: true,
  });
});

// User subscription endpoints
const purchaseSubscription = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const { subscriptionPlanId, paymentMethodId } = req.body;
  
  const result = await SubscriptionServices.purchaseSubscription(
    userId,
    subscriptionPlanId,
    paymentMethodId
  );
  
  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    message: result.message,
    data: result.subscription,
    success: true,
  });
});

// Create a Stripe Checkout Session and return URL to frontend
const createCheckoutSession = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const { subscriptionPlanId, successUrl, cancelUrl } = req.body;

  if (!subscriptionPlanId) {
    return sendResponse(res, {
      statusCode: StatusCodes.BAD_REQUEST,
      message: "subscriptionPlanId is required",
      success: false,
    });
  }

  const session = await SubscriptionServices.createCheckoutSession(
    userId,
    subscriptionPlanId,
    successUrl, // Optional - will use default if not provided
    cancelUrl   // Optional - will use default if not provided
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    message: "Checkout session created",
    data: { url: (session as any).url, id: (session as any).id },
    success: true,
  });
});

const getMySubscription = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const result = await SubscriptionServices.getMySubscription(userId);
  
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    message: result ? "Subscription retrieved successfully" : "No active subscription",
    data: result,
    success: true,
  });
});

const cancelMySubscription = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const { cancelAtPeriodEnd } = req.body;
  
  const result = await SubscriptionServices.cancelMySubscription(
    userId,
    cancelAtPeriodEnd
  );
  
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    message: result.message,
    data: result.subscription,
    success: true,
  });
});

const changeSubscriptionPlan = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const { newSubscriptionPlanId } = req.body;
  
  const result = await SubscriptionServices.changeSubscriptionPlan(
    userId,
    newSubscriptionPlanId
  );
  
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    message: result.message,
    data: result.subscription,
    success: true,
  });
});

// Admin: Get all subscribed users
const getAllSubscribedUsers = catchAsync(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const status = req.query.status as "ACTIVE" | "CANCELLED" | undefined;
  
  const result = await SubscriptionServices.getAllSubscribedUsers(page, limit, status);
  
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    message: "Subscribed users retrieved successfully",
    data: result.data,
    success: true,
    meta: result.meta,
  });
});

export const SubscriptionControllers = {
  createSubscription,
  getAllSubscriptions,
  getSingleSubscription,
  updateSubscription,
  deleteSubscription,
  purchaseSubscription,
  createCheckoutSession,
  getMySubscription,
  cancelMySubscription,
  changeSubscriptionPlan,
  getAllSubscribedUsers,
};
