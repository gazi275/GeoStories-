import { prisma } from "../../../utils/prisma";
import ApiError from "../../error/ApiErrors";
import { StatusCodes } from "http-status-codes";
import { ReactionType } from "@prisma/client";

// Story Reactions
const createOrUpdateStoryReaction = async (
  userId: string,
  storyId: string,
  type: ReactionType
) => {
  // Check if story exists
  const story = await prisma.story.findUnique({
    where: { id: storyId },
    select: { userId: true, title: true },
  });

  if (!story) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Story not found");
  }

  // Check if user already reacted to this story
  const existingReaction = await prisma.reaction.findFirst({
    where: {
      userId,
      storyId,
    },
  });

  let reaction;

  if (existingReaction) {
    // Update existing reaction
    reaction = await prisma.reaction.update({
      where: { id: existingReaction.id },
      data: { type },
    });
  } else {
    // Create new reaction
    reaction = await prisma.reaction.create({
      data: {
        userId,
        storyId,
        type,
      },
    });

    // Increment totalLikesGiven for the user
    await prisma.user.update({
      where: { id: userId },
      data: {
        totalLikesGiven: { increment: 1 },
      },
    });

    // Notify story author if it's not their own story
    if (story.userId && story.userId !== userId) {
      await prisma.notifications.create({
        data: {
          receiverId: story.userId,
          senderId: userId,
          title: "New Reaction",
          body: `Someone reacted to your story "${story.title}"`,
          read: false,
        },
      });
    }
  }

  return reaction;
};

const removeStoryReaction = async (userId: string, storyId: string) => {
  const reaction = await prisma.reaction.findFirst({
    where: {
      userId,
      storyId,
    },
  });

  if (!reaction) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Reaction not found");
  }

  await prisma.reaction.delete({
    where: { id: reaction.id },
  });

  return { message: "Reaction removed successfully" };
};

// Comment Reactions - Toggle system (no type needed)
const toggleCommentReaction = async (
  userId: string,
  commentId?: string,
  replyId?: string
) => {
  // Validate that either commentId or replyId is provided
  if (!commentId && !replyId) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Either commentId or replyId is required");
  }

  // Check if it's a comment or reply
  if (commentId) {
    // Check if comment exists
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { 
        userId: true, 
        content: true,
        storyId: true,
      },
    });

    if (!comment) {
      throw new ApiError(StatusCodes.NOT_FOUND, "Comment not found");
    }

    // Check if user already reacted to this comment
    const existingReaction = await prisma.commentReaction.findFirst({
      where: {
        userId,
        commentId,
      },
    });

    if (existingReaction) {
      // Remove reaction (unreact)
      await prisma.commentReaction.delete({
        where: { id: existingReaction.id },
      });

      return { 
        message: "Comment unreacted successfully",
        isReacted: false,
      };
    } else {
      // Create new reaction (react)
      const reaction = await prisma.commentReaction.create({
        data: {
          userId,
          commentId,
          type: "LIKE_HIGH", // Default reaction type
        },
      });

      // Notify comment author if it's not their own comment
      if (comment.userId && comment.userId !== userId) {
        await prisma.notifications.create({
          data: {
            receiverId: comment.userId,
            senderId: userId,
            title: "Reaction on Comment",
            body: `Someone reacted to your comment`,
            read: false,
          },
        });
      }

      return { 
        message: "Comment reacted successfully",
        isReacted: true,
        reaction,
      };
    }
  } else if (replyId) {
    // Check if reply exists
    const reply = await prisma.reply.findUnique({
      where: { id: replyId },
      select: { userId: true },
    });

    if (!reply) {
      throw new ApiError(StatusCodes.NOT_FOUND, "Reply not found");
    }

    // Check if user already reacted to this reply
    const existingReaction = await prisma.commentReaction.findFirst({
      where: {
        userId,
        replyId,
      },
    });

    if (existingReaction) {
      // Remove reaction (unreact)
      await prisma.commentReaction.delete({
        where: { id: existingReaction.id },
      });

      return { 
        message: "Reply unreacted successfully",
        isReacted: false,
      };
    } else {
      // Create new reaction (react)
      const reaction = await prisma.commentReaction.create({
        data: {
          userId,
          replyId,
          type: "LIKE_HIGH", // Default reaction type
        },
      });

      // Notify reply author if it's not their own reply
      if (reply.userId && reply.userId !== userId) {
        await prisma.notifications.create({
          data: {
            receiverId: reply.userId,
            senderId: userId,
            title: "Reaction on Reply",
            body: `Someone reacted to your reply`,
            read: false,
          },
        });
      }

      return { 
        message: "Reply reacted successfully",
        isReacted: true,
        reaction,
      };
    }
  }
};

export const ReactionServices = {
  createOrUpdateStoryReaction,
  removeStoryReaction,
  toggleCommentReaction,
};
