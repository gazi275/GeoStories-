import { prisma } from "../../../utils/prisma";
import ApiError from "../../error/ApiErrors";
import { StatusCodes } from "http-status-codes";

// Create a new tag
const createTag = async (name: string) => {
  // Check if tag already exists
  const existingTag = await prisma.tags.findUnique({
    where: { name: name.toLowerCase().trim() },
  });

  if (existingTag) {
    throw new ApiError(StatusCodes.CONFLICT, "Tag already exists");
  }

  const tag = await prisma.tags.create({
    data: {
      name: name.toLowerCase().trim(),
    },
  });

  return tag;
};

// Get all tags
const getAllTags = async (query: any) => {
  const { page = 1, limit = 50, search } = query;
  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const whereConditions: any = {};

  if (search) {
    whereConditions.name = {
      contains: search.toLowerCase(),
      mode: "insensitive",
    };
  }

  const [tags, totalCount] = await Promise.all([
    prisma.tags.findMany({
      where: whereConditions,
      skip,
      take,
      orderBy: {
        name: "asc",
      },
    }),
    prisma.tags.count({
      where: whereConditions,
    }),
  ]);

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / Number(limit)),
    },
    data: tags,
  };
};

// Get single tag
const getSingleTag = async (id: string) => {
  const tag = await prisma.tags.findUnique({
    where: { id },
  });

  if (!tag) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Tag not found");
  }

  return tag;
};

// Update tag
const updateTag = async (id: string, name: string) => {
  // Check if tag exists
  const existingTag = await prisma.tags.findUnique({
    where: { id },
  });

  if (!existingTag) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Tag not found");
  }

  // Check if new name already exists
  const duplicateTag = await prisma.tags.findFirst({
    where: {
      name: name.toLowerCase().trim(),
      id: { not: id },
    },
  });

  if (duplicateTag) {
    throw new ApiError(StatusCodes.CONFLICT, "Tag name already exists");
  }

  const tag = await prisma.tags.update({
    where: { id },
    data: {
      name: name.toLowerCase().trim(),
    },
  });

  return tag;
};

// Delete tag
const deleteTag = async (id: string) => {
  const tag = await prisma.tags.findUnique({
    where: { id },
  });

  if (!tag) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Tag not found");
  }

  await prisma.tags.delete({
    where: { id },
  });

  return tag;
};

// Get popular tags (most used in stories)
const getPopularTags = async (limit: number = 10) => {
  // Get all stories and count tag occurrences
  const stories = await prisma.story.findMany({
    where: {
      isActive: true,
      status: "APPROVED",
    },
    select: {
      tags: true,
    },
  });

  // Count tag occurrences
  const tagCounts: { [key: string]: number } = {};
  stories.forEach((story) => {
    story.tags.forEach((tag) => {
      const normalizedTag = tag.toLowerCase();
      tagCounts[normalizedTag] = (tagCounts[normalizedTag] || 0) + 1;
    });
  });

  // Sort by count and get top tags
  const popularTags = Object.entries(tagCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit)
    .map(([name, count]) => ({
      name,
      count,
    }));

  return popularTags;
};

// Create multiple tags at once
const createMultipleTags = async (names: string[]) => {
  const uniqueNames = [...new Set(names.map((n) => n.toLowerCase().trim()))];
  
  // Check which tags already exist
  const existingTags = await prisma.tags.findMany({
    where: {
      name: { in: uniqueNames },
    },
  });

  const existingTagNames = existingTags.map((t) => t.name);
  const newTagNames = uniqueNames.filter((n) => !existingTagNames.includes(n));

  if (newTagNames.length === 0) {
    return { created: 0, existing: existingTags.length, tags: existingTags };
  }

  // Create new tags
  const newTags = await prisma.tags.createMany({
    data: newTagNames.map((name) => ({ name })),
  });

  // Fetch all created tags
  const allTags = await prisma.tags.findMany({
    where: {
      name: { in: uniqueNames },
    },
  });

  return {
    created: newTags.count,
    existing: existingTags.length,
    tags: allTags,
  };
};

export const TagServices = {
  createTag,
  getAllTags,
  getSingleTag,
  updateTag,
  deleteTag,
  getPopularTags,
  createMultipleTags,
};
