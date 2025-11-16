import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../middleware/sendResponse";
import { ReactionServices } from "./reaction.service";
import { StatusCodes } from "http-status-codes";

const reactToStory = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const { storyId, type } = req.body;

  const reaction = await ReactionServices.createOrUpdateStoryReaction(
    userId,
    storyId,
    type
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Reacted to story successfully",
    data: reaction,
  });
});

const removeStoryReaction = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const { storyId } = req.body;

  const result = await ReactionServices.removeStoryReaction(userId, storyId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Reaction removed successfully",
    data: result,
  });
});

const reactToComment = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const { commentId, type } = req.body;

  const reaction = await ReactionServices.createOrUpdateCommentReaction(
    userId,
    commentId,
    type
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Reacted to comment successfully",
    data: reaction,
  });
});

const removeCommentReaction = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const { commentId } = req.body;

  const result = await ReactionServices.removeCommentReaction(userId, commentId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Reaction removed successfully",
    data: result,
  });
});

const reactToReply = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const { replyId, type } = req.body;

  const reaction = await ReactionServices.createOrUpdateReplyReaction(
    userId,
    replyId,
    type
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Reacted to reply successfully",
    data: reaction,
  });
});

const removeReplyReaction = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const { replyId } = req.body;

  const result = await ReactionServices.removeReplyReaction(userId, replyId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Reaction removed successfully",
    data: result,
  });
});

export const ReactionControllers = {
  reactToStory,
  removeStoryReaction,
  reactToComment,
  removeCommentReaction,
  reactToReply,
  removeReplyReaction,
};
