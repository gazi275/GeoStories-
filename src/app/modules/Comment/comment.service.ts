import { Comment } from "@prisma/client";
import { prisma } from "../../../utils/prisma";
import ApiError from "../../error/ApiErrors"

const createComment = async (payload: Comment) => {
  const comment = await prisma.comment.create({
    data: payload,
  });
  return comment;
};

const getAllComments = async (query: any) => {
  const { page = 1, limit = 10 } = query;

  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const whereConditions: any = {};

  const totalCount = await prisma.comment.count({
    where: whereConditions,
  });

  const comments = await prisma.comment.findMany({
    where: whereConditions,
    skip,
    take,
  });

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / Number(limit)),
    },
    data: comments,
  };
};

const getSingleComment = async (id: string) => {
  const comment = await prisma.comment.findUnique({
    where: {
      id,
    },
  });

  if (!comment) {
    throw new ApiError(400, "Comment not found");
  }

  return comment;
};

const updateComment = async (id: string, payload: Partial<Comment>) => {
  const comment = await prisma.comment.update({
    where: {
      id,
    },
    data: payload,
  });

  return comment;
};

const deleteComment = async (id: string) => {
  const comment = await prisma.comment.findUnique({
    where: {
      id,
    },
  });

  if (!comment) {
    throw new ApiError(400, "Comment not found");
  }

  await prisma.comment.delete({
    where: {
      id,
    },
  });

  return comment;
};

export const CommentServices = {
  createComment,
  getAllComments,
  getSingleComment,
  updateComment,
  deleteComment,
};