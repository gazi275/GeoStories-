import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../middleware/sendResponse"
import { StoryServices } from "./story.service"

const createStory = catchAsync(async (req, res) => {
  const story = await StoryServices.createStory(req.body)

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Story created successfully",
    data: story,
  })
})

const getAllStorys = catchAsync(async (req, res) => {
  const storys = await StoryServices.getAllStorys(req.query)

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Storys retrieved successfully",
    data: storys,
  })
})

const getSingleStory = catchAsync(async (req, res) => {
  const story = await StoryServices.getSingleStory(req.params.id)

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Story retrieved successfully",
    data: story,
  })
})

const updateStory = catchAsync(async (req, res) => {
  const story = await StoryServices.updateStory(req.params.id, req.body)

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Story updated successfully",
    data: story,
  })
})

const deleteStory = catchAsync(async (req, res) => {
  const story = await StoryServices.deleteStory(req.params.id)

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Story deleted successfully",
    data: story,
  })
})

export const StoryControllers = {
  createStory,
  getAllStorys,
  getSingleStory,
  updateStory,
  deleteStory,
}
