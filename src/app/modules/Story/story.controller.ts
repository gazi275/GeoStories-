import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../middleware/sendResponse";
import { StoryServices } from "./story.service";
import { StatusCodes } from "http-status-codes";
import { getImageUrl } from "../../helper/uploadFile";
import ApiError from "../../error/ApiErrors";

const createStory = catchAsync(async (req, res) => {
  const userId = req.user?.id; 
  const storyImage = req.file as any;
  const story = await StoryServices.createStory(req.body, userId, storyImage);

  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: "Story created successfully",
    data: story,
  });
});

const getAllStorys = catchAsync(async (req, res) => {
  const userId = req.user?.id; // Optional
  const stories = await StoryServices.getAllStorys(req.query, userId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Stories retrieved successfully",
    data: stories,
  });
});

const getSingleStory = catchAsync(async (req, res) => {
  const userId = req.user?.id; // Optional
  const story = await StoryServices.getSingleStory(req.params.id, userId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Story retrieved successfully",
    data: story,
  });
});

const updateStory = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const storyImage = req?.file as any;
  const story = await StoryServices.updateStory(req.params.id, req.body, userId, storyImage);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Story updated successfully",
    data: story,
  });
});

const deleteStory = catchAsync(async (req, res) => {
  const story = await StoryServices.deleteStory(req.params.id);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Story deleted successfully",
    data: story,
  });
});

const getMyStories = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const stories = await StoryServices.getMyStories(userId, req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "My stories retrieved successfully",
    data: stories,
  });
});

const saveStory = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const { storyId } = req.body;
  const result = await StoryServices.saveStory(userId, storyId);

  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: "Story saved successfully",
    data: result,
  });
});

const unsaveStory = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const { storyId } = req.body;
  const result = await StoryServices.unsaveStory(userId, storyId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Story unsaved successfully",
    data: result,
  });
});

const getSavedStories = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const stories = await StoryServices.getSavedStories(userId, req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Saved stories retrieved successfully",
    data: stories,
  });
});

const updateStoryStatus = catchAsync(async (req, res) => {
  const { id: adminId } = req.user;
  const { id: storyId } = req.params;
  const { status: statusValue } = req.body;
  
  // Validate status value
  const validStatuses = ["PENDING", "APPROVED", "REJECTED"];
  if (!validStatuses.includes(statusValue)) {
    throw new ApiError(400, `Invalid status. Must be one of: ${validStatuses.join(", ")}`);
  }
  
  const story = await StoryServices.updateStoryStatus(storyId, statusValue as "PENDING" | "APPROVED" | "REJECTED", adminId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: `Story status updated to ${statusValue} successfully`,
    data: story,
  });
});

const getStoriesByStatus = catchAsync(async (req, res) => {
  const { status: statusParam } = req.params;
  
  // Validate status parameter
  const validStatuses = ["PENDING", "APPROVED", "REJECTED"];
  if (!validStatuses.includes(statusParam)) {
    throw new ApiError(400, `Invalid status. Must be one of: ${validStatuses.join(", ")}`);
  }
  
  const stories = await StoryServices.getStoriesByStatus(statusParam as "PENDING" | "APPROVED" | "REJECTED", req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: `${statusParam} stories retrieved successfully`,
    data: stories,
  });
});

const adminUpdateStory = catchAsync(async (req, res) => {
  const storyImage = req?.file as any;
  const story = await StoryServices.adminUpdateStory(req.params.id, req.body, storyImage);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Story updated successfully by admin",
    data: story,
  });
});

const rateStory = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const { storyId, ratingType } = req.body;

  if (!["LIKE", "DISLIKE"].includes(ratingType)) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid rating type. Use LIKE or DISLIKE");
  }

  const result = await StoryServices.rateStory(storyId, userId, ratingType);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: result.message,
    data: null,
  });
});

const getStoryRatingStats = catchAsync(async (req, res) => {
  const stats = await StoryServices.getStoryRatingStats(req.params.id);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Story rating stats retrieved successfully",
    data: stats,
  });
});

const getUserStoryRating = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const rating = await StoryServices.getUserStoryRating(req.params.id, userId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "User rating retrieved successfully",
    data: rating,
  });
});

const getUserStories = catchAsync(async (req, res) => {
  const stories = await StoryServices.getUserStories(req.params.userId, req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "User stories retrieved successfully",
    data: stories,
  });
});

export const StoryControllers = {
  createStory,
  getAllStorys,
  getSingleStory,
  updateStory,
  deleteStory,
  getMyStories,
  saveStory,
  unsaveStory,
  getSavedStories,
  updateStoryStatus,
  getStoriesByStatus,
  adminUpdateStory,
  rateStory,
  getStoryRatingStats,
  getUserStoryRating,
  getUserStories,
};
