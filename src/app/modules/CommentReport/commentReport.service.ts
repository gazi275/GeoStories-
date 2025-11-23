import { CommentReport } from "@prisma/client";
import { prisma } from "../../../utils/prisma";
import ApiError from "../../error/ApiErrors";
import { StatusCodes } from "http-status-codes";

const createCommentReport = async (userId: string, payload: { commentId: string; reason: string; notes?: string }) => {
  // Check if comment exists
  const comment = await prisma.comment.findUnique({
    where: { id: payload.commentId },
  });

  if (!comment) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Comment not found");
  }

  // Check if user already reported this comment
  const existingReport = await prisma.commentReport.findFirst({
    where: {
      commentId: payload.commentId,
      userId,
    },
  });

  if (existingReport) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "You have already reported this comment");
  }

  const commentReport = await prisma.commentReport.create({
    data: {
      userId,
      commentId: payload.commentId,
      reason: payload.reason,
      notes: payload.notes,
    },
    include: {
      comment: {
        select: {
          id: true,
          content: true,
          storyId: true,
          userId: true,
          createdAt: true,
        },
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
        },
      },
    },
  });

  return commentReport;
};

const getAllCommentReports = async (query: any) => {
  const { page = 1, limit = 10, commentId } = query;

  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const whereConditions: any = {};

  if (commentId) {
    whereConditions.commentId = commentId;
  }

  const totalCount = await prisma.commentReport.count({
    where: whereConditions,
  });

  const commentReports = await prisma.commentReport.findMany({
    where: whereConditions,
    skip,
    take,
    include: {
      comment: {
        select: {
          id: true,
          content: true,
          storyId: true,
          userId: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
        },
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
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
    data: commentReports,
  };
};

const getSingleCommentReport = async (id: string) => {
  const commentReport = await prisma.commentReport.findUnique({
    where: {
      id,
    },
    include: {
      comment: {
        select: {
          id: true,
          content: true,
          storyId: true,
          userId: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
        },
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
        },
      },
    },
  });

  if (!commentReport) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Comment report not found");
  }

  return commentReport;
};

const deleteCommentReport = async (id: string) => {
  const commentReport = await prisma.commentReport.findUnique({
    where: {
      id,
    },
  });

  if (!commentReport) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Comment report not found");
  }

  await prisma.commentReport.delete({
    where: {
      id,
    },
  });

  return commentReport;
};

// Admin can delete the reported comment
const deleteReportedComment = async (commentId: string) => {
  const comment = await prisma.comment.findUnique({
    where: {
      id: commentId,
    },
  });

  if (!comment) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Comment not found");
  }

  // Delete all reports for this comment (will cascade automatically)
  await prisma.comment.delete({
    where: {
      id: commentId,
    },
  });

  return { message: "Comment and all related reports deleted successfully" };
};

export const CommentReportServices = {
  createCommentReport,
  getAllCommentReports,
  getSingleCommentReport,
  deleteCommentReport,
  deleteReportedComment,
};
