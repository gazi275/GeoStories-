import { Comment, Reply } from "@prisma/client";
import { prisma } from "../../../utils/prisma";
import ApiError from "../../error/ApiErrors";
import { StatusCodes } from "http-status-codes";
import { timeAgo } from "../../helper/timeFormatter";
import { PointsServices } from "../points/points.service";

const createComment = async (payload: any, userId: string) => {
  const { storyId, content } = payload;

  // Check if story exists
  const story = await prisma.story.findUnique({
    where: { id: storyId },
    select: { userId: true, title: true },
  });

  if (!story) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Story not found");
  }

  const comment = await prisma.comment.create({
    data: {
      storyId,
      userId,
      content,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
  });

  // Add points for comment (1 point if > 50 characters)
  await PointsServices.handleCommentPoints(userId, content.length);

  // Notify story author if it's not their own story
  if (story.userId && story.userId !== userId) {
    await prisma.notifications.create({
      data: {
        receiverId: story.userId,
        senderId: userId,
        title: "New Comment",
        body: `Someone commented on your story "${story.title}"`,
        read: false,
      },
    });
  }

  return comment;
};

const createReply = async (payload: any, userId: string) => {
  const { commentId, content, replyToId } = payload;

  // Check if comment exists
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { 
      userId: true,
      storyId: true,
    },
  });

  if (!comment) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Comment not found");
  }

  const reply = await prisma.reply.create({
    data: {
      commentId,
      userId,
      content,
      replyToId: replyToId || null,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
  });

  // Notify comment author if it's not their own comment
  if (comment.userId && comment.userId !== userId) {
    await prisma.notifications.create({
      data: {
        receiverId: comment.userId,
        senderId: userId,
        title: "New Reply",
        body: `Someone replied to your comment`,
        read: false,
      },
    });
  }

  return reply;
};

const getAllComments = async (query: any) => {
  const { page = 1, limit = 10, storyId } = query;

  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const whereConditions: any = {};

  if (storyId) {
    whereConditions.storyId = storyId;
  }

  const totalCount = await prisma.comment.count({
    where: whereConditions,
  });

  const comments = await prisma.comment.findMany({
    where: whereConditions,
    skip,
    take,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
      replies: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
          commentReactions: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  image: true,
                },
              },
            },
          },
          _count: {
            select: {
              commentReactions: true,
            },
          },
        },
        orderBy: {
          createdAt: "asc",
        },
      },
      commentReactions: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
        },
      },
      _count: {
        select: {
          replies: true,
          commentReactions: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / Number(limit)),
    },
    data: comments.map((comment) => ({
      id: comment.id,
      content: comment.content,
      user: comment.user,
      totalReplies: comment._count.replies,
      totalReactions: comment._count.commentReactions,
      replies: comment.replies.map((reply) => ({
        id: reply.id,
        content: reply.content,
        user: reply.user,
        totalReactions: reply._count.commentReactions,
        reactions: reply.commentReactions,
        createdAt: reply.createdAt,
        timeAgo: timeAgo(reply.createdAt),
      })),
      reactions: comment.commentReactions,
      createdAt: comment.createdAt,
      timeAgo: timeAgo(comment.createdAt),
    })),
  };
};

const getSingleComment = async (id: string) => {
  const comment = await prisma.comment.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
      replies: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
          commentReactions: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  image: true,
                },
              },
            },
          },
          _count: {
            select: {
              commentReactions: true,
            },
          },
        },
        orderBy: {
          createdAt: "asc",
        },
      },
      commentReactions: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
        },
      },
      _count: {
        select: {
          replies: true,
          commentReactions: true,
        },
      },
    },
  });

  if (!comment) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Comment not found");
  }

  return {
    id: comment.id,
    content: comment.content,
    user: comment.user,
    totalReplies: comment._count.replies,
    totalReactions: comment._count.commentReactions,
    replies: comment.replies.map((reply) => ({
      id: reply.id,
      content: reply.content,
      user: reply.user,
      totalReactions: reply._count.commentReactions,
      reactions: reply.commentReactions,
      createdAt: reply.createdAt,
      timeAgo: timeAgo(reply.createdAt),
    })),
    reactions: comment.commentReactions,
    createdAt: comment.createdAt,
    timeAgo: timeAgo(comment.createdAt),
  };
};

const updateComment = async (id: string, payload: Partial<Comment>) => {
  const comment = await prisma.comment.update({
    where: { id },
    data: payload,
  });

  return comment;
};

const deleteComment = async (id: string, userId: string, userRole: string) => {
  const comment = await prisma.comment.findUnique({
    where: { id },
  });

  if (!comment) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Comment not found");
  }

  // Check if user is the comment owner or admin
  const isOwner = comment.userId === userId;
  const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';

  if (!isOwner && !isAdmin) {
    throw new ApiError(StatusCodes.FORBIDDEN, "You don't have permission to delete this comment");
  }

  await prisma.comment.delete({
    where: { id },
  });

  return comment;
};

const deleteReply = async (id: string, userId: string, userRole: string) => {
  const reply = await prisma.reply.findUnique({
    where: { id },
  });

  if (!reply) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Reply not found");
  }

  // Check if user is the reply owner or admin
  const isOwner = reply.userId === userId;
  const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';

  if (!isOwner && !isAdmin) {
    throw new ApiError(StatusCodes.FORBIDDEN, "You don't have permission to delete this reply");
  }

  await prisma.reply.delete({
    where: { id },
  });

  return reply;
};

export const CommentServices = {
  createComment,
  createReply,
  getAllComments,
  getSingleComment,
  updateComment,
  deleteComment,
  deleteReply,
};
