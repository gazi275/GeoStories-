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

export const SubscriptionControllers = {
  createSubscription,
  getAllSubscriptions,
  getSingleSubscription,
  updateSubscription,
  deleteSubscription,
};
