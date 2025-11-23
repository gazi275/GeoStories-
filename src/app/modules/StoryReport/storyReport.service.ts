import { StoryReport } from "@prisma/client";
import { prisma } from "../../../utils/prisma";
import ApiError from "../../error/ApiErrors";
import { StatusCodes } from "http-status-codes";

const createStoryReport = async (userId: string, payload: { storyId: string; reason: string; notes?: string }) => {
  // Check if story exists
  const story = await prisma.story.findUnique({
    where: { id: payload.storyId },
  });

  if (!story) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Story not found");
  }

  // Check if user already reported this story
  const existingReport = await prisma.storyReport.findFirst({
    where: {
      storyId: payload.storyId,
      userId,
    },
  });

  if (existingReport) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "You have already reported this story");
  }

  const storyReport = await prisma.storyReport.create({
    data: {
      userId,
      storyId: payload.storyId,
      reason: payload.reason,
      notes: payload.notes,
    },
    include: {
      story: {
        select: {
          id: true,
          title: true,
          userId: true,
          createdAt: true,
          description: true,
          image: true,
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
  return storyReport;
};

const getAllStoryReports = async (query: any) => {
  const { page = 1, limit = 10 } = query;

  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const whereConditions: any = {};

  const totalCount = await prisma.storyReport.count({
    where: whereConditions,
  });

  const storyReports = await prisma.storyReport.findMany({
    where: whereConditions,
    skip,
    take,
    orderBy: {
      createdAt: "desc",
    },
    include: {
      story: {
        select: {
          id: true,
          title: true,
          userId: true,
          createdAt: true,
          description: true,
          image: true,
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

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / Number(limit)),
    },
    data: storyReports,
  };
};

const getSingleStoryReport = async (id: string) => {
  const storyReport = await prisma.storyReport.findUnique({
    where: {
      id,
    },
    include: {
      story: {
        select: {
          id: true,
          title: true,
          userId: true,
          createdAt: true,
          description: true,
          image: true,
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

  if (!storyReport) {
    throw new ApiError(400, "StoryReport not found");
  }

  return storyReport;
};

const updateStoryReport = async (id: string, payload: Partial<StoryReport>) => {
  const storyReport = await prisma.storyReport.update({
    where: {
      id,
    },
    data: payload,
  });

  return storyReport;
};

const deleteStoryReport = async (id: string) => {
  const storyReport = await prisma.storyReport.findUnique({
    where: {
      id,
    },
  });

  if (!storyReport) {
    throw new ApiError(400, "StoryReport not found");
  }

  await prisma.storyReport.delete({
    where: {
      id,
    },
  });

  return storyReport;
};

export const StoryReportServices = {
  createStoryReport,
  getAllStoryReports,
  getSingleStoryReport,
  updateStoryReport,
  deleteStoryReport,
};