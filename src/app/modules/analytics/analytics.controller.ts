import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../middleware/sendResponse";
import { StatusCodes } from "http-status-codes";
import { AnalyticsServices } from "./analytics.service";

const getDashboardAnalytics = catchAsync(async (req, res) => {
  const result = await AnalyticsServices.getDashboardAnalytics();

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Dashboard analytics retrieved successfully",
    data: result,
  });
});

export const AnalyticsControllers = {
  getDashboardAnalytics,
};
