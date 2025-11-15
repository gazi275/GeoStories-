import { StoryReport } from "@prisma/client";
import { prisma } from "../../../utils/prisma";
import ApiError from "../../error/ApiErrors"

const createStoryReport = async (payload: StoryReport) => {
  const storyReport = await prisma.storyReport.create({
    data: payload,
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