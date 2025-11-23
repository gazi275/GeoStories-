import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../middleware/sendResponse"
import { StoryReportServices } from "./storyReport.service"

const createStoryReport = catchAsync(async (req, res) => {
  const userId = req.user.id
  const storyReport = await StoryReportServices.createStoryReport(userId, req.body)

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Story reported successfully",
    data: storyReport,
  })
})

const getAllStoryReports = catchAsync(async (req, res) => {
  const storyReports = await StoryReportServices.getAllStoryReports(req.query)

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "StoryReports retrieved successfully",
    data: storyReports,
  })
})

const getSingleStoryReport = catchAsync(async (req, res) => {
  const storyReport = await StoryReportServices.getSingleStoryReport(req.params.id)

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "StoryReport retrieved successfully",
    data: storyReport,
  })
})

const updateStoryReport = catchAsync(async (req, res) => {
  const storyReport = await StoryReportServices.updateStoryReport(req.params.id, req.body)

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "StoryReport updated successfully",
    data: storyReport,
  })
})

const deleteStoryReport = catchAsync(async (req, res) => {
  const storyReport = await StoryReportServices.deleteStoryReport(req.params.id)

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "StoryReport deleted successfully",
    data: storyReport,
  })
})

export const StoryReportControllers = {
  createStoryReport,
  getAllStoryReports,
  getSingleStoryReport,
  updateStoryReport,
  deleteStoryReport,
}
