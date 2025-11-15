import { Story } from "@prisma/client";
import { prisma } from "../../../utils/prisma";
import ApiError from "../../error/ApiErrors"

const createStory = async (payload: Story) => {
  const story = await prisma.story.create({
    data: payload,
  });
  return story;
};

const getAllStorys = async (query: any) => {
  const { page = 1, limit = 10 } = query;

  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const whereConditions: any = {};

  const totalCount = await prisma.story.count({
    where: whereConditions,
  });

  const storys = await prisma.story.findMany({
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
    data: storys,
  };
};

const getSingleStory = async (id: string) => {
  const story = await prisma.story.findUnique({
    where: {
      id,
    },
  });

  if (!story) {
    throw new ApiError(400, "Story not found");
  }

  return story;
};

const updateStory = async (id: string, payload: Partial<Story>) => {
  const story = await prisma.story.update({
    where: {
      id,
    },
    data: payload,
  });

  return story;
};

const deleteStory = async (id: string) => {
  const story = await prisma.story.findUnique({
    where: {
      id,
    },
  });

  if (!story) {
    throw new ApiError(400, "Story not found");
  }

  await prisma.story.delete({
    where: {
      id,
    },
  });

  return story;
};

export const StoryServices = {
  createStory,
  getAllStorys,
  getSingleStory,
  updateStory,
  deleteStory,
};