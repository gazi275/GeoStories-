import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../middleware/sendResponse";
import { CommentServices } from "./comment.service";
import { StatusCodes } from "http-status-codes";

const createComment = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const comment = await CommentServices.createComment(req.body, userId);

  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: "Comment created successfully",
    data: comment,
  });
});

const createReply = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const reply = await CommentServices.createReply(req.body, userId);

  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: "Reply created successfully",
    data: reply,
  });
});

const getAllComments = catchAsync(async (req, res) => {
  const comments = await CommentServices.getAllComments(req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Comments retrieved successfully",
    data: comments,
  });
});

const getSingleComment = catchAsync(async (req, res) => {
  const comment = await CommentServices.getSingleComment(req.params.id);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Comment retrieved successfully",
    data: comment,
  });
});

const updateComment = catchAsync(async (req, res) => {
  const comment = await CommentServices.updateComment(req.params.id, req.body);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Comment updated successfully",
    data: comment,
  });
});

const deleteComment = catchAsync(async (req, res) => {
  const { id: userId, role: userRole } = req.user;
  const comment = await CommentServices.deleteComment(req.params.id, userId, userRole);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Comment deleted successfully",
    data: comment,
  });
});

const deleteReply = catchAsync(async (req, res) => {
  const { id: userId, role: userRole } = req.user;
  const reply = await CommentServices.deleteReply(req.params.id, userId, userRole);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Reply deleted successfully",
    data: reply,
  });
});

export const CommentControllers = {
  createComment,
  createReply,
  getAllComments,
  getSingleComment,
  updateComment,
  deleteComment,
  deleteReply,
};
