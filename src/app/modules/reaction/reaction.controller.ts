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

const toggleCommentReaction = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const { commentId, replyId } = req.body;

  const result = await ReactionServices.toggleCommentReaction(
    userId,
    commentId,
    replyId
  );

  const message = result?.message ?? "Comment reaction toggled successfully";

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message,
    data: result ?? null,
  });
});

export const ReactionControllers = {
  reactToStory,
  removeStoryReaction,
  toggleCommentReaction,
};
