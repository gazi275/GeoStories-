import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../middleware/sendResponse";
import { CommentReportServices } from "./commentReport.service";
import { StatusCodes } from "http-status-codes";

const createCommentReport = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const commentReport = await CommentReportServices.createCommentReport(userId, req.body);

  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: "Comment reported successfully",
    data: commentReport,
  });
});

const getAllCommentReports = catchAsync(async (req, res) => {
  const commentReports = await CommentReportServices.getAllCommentReports(req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Comment reports retrieved successfully",
    data: commentReports,
  });
});

const getSingleCommentReport = catchAsync(async (req, res) => {
  const commentReport = await CommentReportServices.getSingleCommentReport(req.params.id);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Comment report retrieved successfully",
    data: commentReport,
  });
});

const deleteCommentReport = catchAsync(async (req, res) => {
  const commentReport = await CommentReportServices.deleteCommentReport(req.params.id);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Comment report deleted successfully",
    data: commentReport,
  });
});

const deleteReportedComment = catchAsync(async (req, res) => {
  const result = await CommentReportServices.deleteReportedComment(req.params.commentId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Reported comment deleted successfully",
    data: result,
  });
});

export const CommentReportControllers = {
  createCommentReport,
  getAllCommentReports,
  getSingleCommentReport,
  deleteCommentReport,
  deleteReportedComment,
};
