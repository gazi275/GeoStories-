import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../middleware/sendResponse"
import { CommentServices } from "./comment.service"

const createComment = catchAsync(async (req, res) => {
  const comment = await CommentServices.createComment(req.body)

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Comment created successfully",
    data: comment,
  })
})

const getAllComments = catchAsync(async (req, res) => {
  const comments = await CommentServices.getAllComments(req.query)

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Comments retrieved successfully",
    data: comments,
  })
})

const getSingleComment = catchAsync(async (req, res) => {
  const comment = await CommentServices.getSingleComment(req.params.id)

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Comment retrieved successfully",
    data: comment,
  })
})

const updateComment = catchAsync(async (req, res) => {
  const comment = await CommentServices.updateComment(req.params.id, req.body)

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Comment updated successfully",
    data: comment,
  })
})

const deleteComment = catchAsync(async (req, res) => {
  const comment = await CommentServices.deleteComment(req.params.id)

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Comment deleted successfully",
    data: comment,
  })
})

export const CommentControllers = {
  createComment,
  getAllComments,
  getSingleComment,
  updateComment,
  deleteComment,
}
