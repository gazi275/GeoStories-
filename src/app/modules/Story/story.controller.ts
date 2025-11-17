import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../middleware/sendResponse";
import { StoryServices } from "./story.service";
import { StatusCodes } from "http-status-codes";
import { getImageUrl } from "../../helper/uploadFile";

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
  const storyImage = req.file as any;
  const story = await StoryServices.updateStory(req.params.id, req.body, storyImage);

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

const approveStory = catchAsync(async (req, res) => {
  const { id: adminId } = req.user;
  const { id: storyId } = req.params;
  const story = await StoryServices.approveStory(storyId, adminId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Story approved successfully",
    data: story,
  });
});

const rejectStory = catchAsync(async (req, res) => {
  const { id: adminId } = req.user;
  const { id: storyId } = req.params;
  const story = await StoryServices.rejectStory(storyId, adminId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Story rejected successfully",
    data: story,
  });
});

const publishStory = catchAsync(async (req, res) => {
  const { id: storyId } = req.params;
  const story = await StoryServices.publishStory(storyId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Story published successfully",
    data: story,
  });
});

const unpublishStory = catchAsync(async (req, res) => {
  const { id: storyId } = req.params;
  const story = await StoryServices.unpublishStory(storyId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Story unpublished successfully",
    data: story,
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
  approveStory,
  rejectStory,
  publishStory,
  unpublishStory,
};
