import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../middleware/sendResponse";
import { PointsServices } from "./points.service";
import { StatusCodes } from "http-status-codes";
import ApiError from "../../error/ApiErrors";

const handleShare = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const { type, storyId } = req.body;

  if (!["REGISTRATION", "STORY"].includes(type)) {
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      "Invalid share type. Use REGISTRATION or STORY"
    );
  }

  if (type === "STORY" && !storyId) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Story ID is required for story share");
  }

  const result = await PointsServices.handleShare(userId, type, storyId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: result.message,
    data: result,
  });
});

const getUserStats = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const stats = await PointsServices.getUserStats(userId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "User stats retrieved successfully",
    data: stats,
  });
});

const getPublicUserStats = catchAsync(async (req, res) => {
  const { userId } = req.params;
  const stats = await PointsServices.getUserStats(userId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "User stats retrieved successfully",
    data: stats,
  });
});

export const PointsControllers = {
  handleShare,
  getUserStats,
  getPublicUserStats,
};
