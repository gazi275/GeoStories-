import { Story } from "@prisma/client";import { Story } from "@prisma/client";

import { prisma } from "../../../utils/prisma";import { prisma } from "../../../utils/prisma";

import ApiError from "../../error/ApiErrors";import ApiError from "../../error/ApiErrors"

import { 

  calculateDistanceInMiles, const createStory = async (payload: Story) => {

  formatDistanceInMiles,   const story = await prisma.story.create({

  getCoordinatesFromPlace,     data: payload,

  isWithinRadius   });

} from "../../helper/geolocation";  return story;

import { timeAgo } from "../../helper/timeFormatter";};

import { FollowerServices } from "../follower/follower.service";

const getAllStorys = async (query: any) => {

const createStory = async (payload: any, userId?: string) => {  const { page = 1, limit = 10 } = query;

  const storyData: any = {

    title: payload.title,  const skip = (Number(page) - 1) * Number(limit);

    description: payload.description,  const take = Number(limit);

    image: payload.image,

    latitude: payload.latitude,  const whereConditions: any = {};

    longitude: payload.longitude,

    imageLink: payload.imageLink,  const totalCount = await prisma.story.count({

    tags: payload.tags || [],    where: whereConditions,

    source: payload.source,  });

    placeName: payload.placeName,

    isAnonymous: payload.isAnonymous || false,  const storys = await prisma.story.findMany({

  };    where: whereConditions,

    skip,

  // If not anonymous, require userId    take,

  if (!payload.isAnonymous && !userId) {  });

    throw new ApiError(400, "User ID is required for non-anonymous stories");

  }  return {

    meta: {

  if (!payload.isAnonymous) {      page: Number(page),

    storyData.userId = userId;      limit: Number(limit),

  }      totalCount,

      totalPages: Math.ceil(totalCount / Number(limit)),

  const story = await prisma.story.create({    },

    data: storyData,    data: storys,

    include: {  };

      user: {};

        select: {

          id: true,const getSingleStory = async (id: string) => {

          name: true,  const story = await prisma.story.findUnique({

          email: true,    where: {

          image: true,      id,

        },    },

      },  });

    },

  });  if (!story) {

    throw new ApiError(400, "Story not found");

  // Notify nearby users about the new story  }

  if (story.latitude && story.longitude && userId) {

    notifyNearbyUsers(story.id, userId, story.latitude, story.longitude);  return story;

  }};



  return story;const updateStory = async (id: string, payload: Partial<Story>) => {

};  const story = await prisma.story.update({

    where: {

// Notify users within 2km radius about new story      id,

const notifyNearbyUsers = async (    },

  storyId: string,    data: payload,

  storyAuthorId: string,  });

  lat: number,

  lon: number  return story;

) => {};

  try {

    const nearbyUsers = await prisma.user.findMany({const deleteStory = async (id: string) => {

      where: {  const story = await prisma.story.findUnique({

        AND: [    where: {

          { id: { not: storyAuthorId } },      id,

          { latitude: { not: null } },    },

          { longitude: { not: null } },  });

        ],

      },  if (!story) {

      select: {    throw new ApiError(400, "Story not found");

        id: true,  }

        name: true,

        latitude: true,  await prisma.story.delete({

        longitude: true,    where: {

      },      id,

    });    },

  });

    const usersToNotify = nearbyUsers.filter((user) => {

      if (user.latitude && user.longitude) {  return story;

        return isWithinRadius(lat, lon, user.latitude, user.longitude, 2);};

      }

      return false;export const StoryServices = {

    });  createStory,

  getAllStorys,

    if (usersToNotify.length > 0) {  getSingleStory,

      await prisma.notifications.createMany({  updateStory,

        data: usersToNotify.map((user) => ({  deleteStory,

          receiverId: user.id,};
          senderId: storyAuthorId,
          title: "New Story Nearby",
          body: "A new story was posted near your location",
          read: false,
        })),
      });
    }
  } catch (error) {
    console.error("Error notifying nearby users:", error);
  }
};

const getAllStorys = async (query: any, userId?: string) => {
  const { 
    page = 1, 
    limit = 10, 
    search, 
    place, 
    radius = 2, // Default 2km radius
    isApproved,
    userId: filterByUserId,
  } = query;

  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const whereConditions: any = {
    isActive: true,
  };

  // Filter by approval status (for admin)
  if (isApproved !== undefined) {
    whereConditions.isApproved = isApproved === "true";
  } else {
    // Public users only see approved stories
    whereConditions.isApproved = true;
  }

  // Search by title or description
  if (search) {
    whereConditions.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { tags: { has: search } },
    ];
  }

  // Filter by user
  if (filterByUserId) {
    whereConditions.userId = filterByUserId;
  }

  let stories: any[] = [];
  let totalCount = 0;

  // Search by place name with radius
  if (place) {
    const coordinates = getCoordinatesFromPlace(place);
    
    if (!coordinates) {
      throw new ApiError(400, `Location "${place}" not found. Please try a different location.`);
    }

    // Get all stories (need to filter by distance after fetching)
    const allStories = await prisma.story.findMany({
      where: whereConditions,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            latitude: true,
            longitude: true,
          },
        },
        reactions: true,
        comments: true,
        _count: {
          select: {
            reactions: true,
            comments: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Filter by radius
    const filteredStories = allStories.filter((story) => {
      if (story.latitude && story.longitude) {
        return isWithinRadius(
          coordinates.latitude,
          coordinates.longitude,
          story.latitude,
          story.longitude,
          Number(radius)
        );
      }
      return false;
    });

    totalCount = filteredStories.length;
    stories = filteredStories.slice(skip, skip + take);
  } else {
    totalCount = await prisma.story.count({
      where: whereConditions,
    });

    stories = await prisma.story.findMany({
      where: whereConditions,
      skip,
      take,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            latitude: true,
            longitude: true,
          },
        },
        reactions: true,
        comments: true,
        _count: {
          select: {
            reactions: true,
            comments: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  // Enrich stories with additional data
  const enrichedStories = await Promise.all(
    stories.map(async (story) => {
      let distance = null;
      let isFollowing = false;

      // Calculate distance if user has location
      if (userId) {
        const currentUser = await prisma.user.findUnique({
          where: { id: userId },
          select: { latitude: true, longitude: true },
        });

        if (
          currentUser?.latitude &&
          currentUser?.longitude &&
          story.latitude &&
          story.longitude
        ) {
          const distInMiles = calculateDistanceInMiles(
            currentUser.latitude,
            currentUser.longitude,
            story.latitude,
            story.longitude
          );
          distance = formatDistanceInMiles(distInMiles);
        }

        // Check if following the story author
        if (story.userId && story.userId !== userId) {
          isFollowing = await FollowerServices.checkIsFollowing(userId, story.userId);
        }
      }

      return {
        id: story.id,
        title: story.title,
        description: story.description,
        image: story.image,
        imageLink: story.imageLink,
        tags: story.tags,
        placeName: story.placeName,
        isAnonymous: story.isAnonymous,
        isApproved: story.isApproved,
        author: story.isAnonymous
          ? null
          : {
              id: story.user?.id,
              name: story.user?.name,
              email: story.user?.email,
              image: story.user?.image,
            },
        totalLikes: story._count.reactions,
        totalComments: story._count.comments,
        timeAgo: timeAgo(story.createdAt),
        distance,
        isFollowing,
        createdAt: story.createdAt,
        updatedAt: story.updatedAt,
      };
    })
  );

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / Number(limit)),
    },
    data: enrichedStories,
  };
};

const getSingleStory = async (id: string, userId?: string) => {
  const story = await prisma.story.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          latitude: true,
          longitude: true,
        },
      },
      comments: {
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
      },
      reactions: {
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
          reactions: true,
          comments: true,
        },
      },
    },
  });

  if (!story) {
    throw new ApiError(400, "Story not found");
  }

  let distance = null;
  let isFollowing = false;

  if (userId) {
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { latitude: true, longitude: true },
    });

    if (
      currentUser?.latitude &&
      currentUser?.longitude &&
      story.latitude &&
      story.longitude
    ) {
      const distInMiles = calculateDistanceInMiles(
        currentUser.latitude,
        currentUser.longitude,
        story.latitude,
        story.longitude
      );
      distance = formatDistanceInMiles(distInMiles);
    }

    if (story.userId && story.userId !== userId) {
      isFollowing = await FollowerServices.checkIsFollowing(userId, story.userId);
    }
  }

  // Group reactions by type
  const reactionsByType = story.reactions.reduce((acc: any, reaction) => {
    if (!acc[reaction.type]) {
      acc[reaction.type] = [];
    }
    acc[reaction.type].push({
      id: reaction.user.id,
      name: reaction.user.name,
      image: reaction.user.image,
    });
    return acc;
  }, {});

  return {
    id: story.id,
    title: story.title,
    description: story.description,
    image: story.image,
    imageLink: story.imageLink,
    tags: story.tags,
    placeName: story.placeName,
    isAnonymous: story.isAnonymous,
    isApproved: story.isApproved,
    author: story.isAnonymous
      ? null
      : {
          id: story.user?.id,
          name: story.user?.name,
          email: story.user?.email,
          image: story.user?.image,
        },
    totalLikes: story._count.reactions,
    totalComments: story._count.comments,
    reactions: reactionsByType,
    comments: story.comments.map((comment) => ({
      id: comment.id,
      content: comment.content,
      user: comment.user,
      totalReplies: comment._count.replies,
      totalReactions: comment._count.commentReactions,
      replies: comment.replies,
      reactions: comment.commentReactions,
      createdAt: comment.createdAt,
      timeAgo: timeAgo(comment.createdAt),
    })),
    timeAgo: timeAgo(story.createdAt),
    distance,
    isFollowing,
    createdAt: story.createdAt,
    updatedAt: story.updatedAt,
  };
};

const updateStory = async (id: string, payload: Partial<Story>) => {
  const story = await prisma.story.update({
    where: { id },
    data: payload,
  });

  return story;
};

const deleteStory = async (id: string) => {
  const story = await prisma.story.findUnique({
    where: { id },
  });

  if (!story) {
    throw new ApiError(400, "Story not found");
  }

  await prisma.story.delete({
    where: { id },
  });

  return story;
};

const getMyStories = async (userId: string, query: any) => {
  const { page = 1, limit = 10 } = query;
  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const totalCount = await prisma.story.count({
    where: {
      userId,
      isActive: true,
    },
  });

  const stories = await prisma.story.findMany({
    where: {
      userId,
      isActive: true,
    },
    skip,
    take,
    include: {
      _count: {
        select: {
          reactions: true,
          comments: true,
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
    data: stories.map((story) => ({
      ...story,
      totalLikes: story._count.reactions,
      totalComments: story._count.comments,
      timeAgo: timeAgo(story.createdAt),
    })),
  };
};

const saveStory = async (userId: string, storyId: string) => {
  // Check if story exists
  const story = await prisma.story.findUnique({
    where: { id: storyId },
  });

  if (!story) {
    throw new ApiError(404, "Story not found");
  }

  // Check if already saved
  const existingSave = await prisma.savedStory.findFirst({
    where: {
      userId,
      storyId,
    },
  });

  if (existingSave) {
    throw new ApiError(400, "Story already saved");
  }

  const savedStory = await prisma.savedStory.create({
    data: {
      userId,
      storyId,
    },
    include: {
      story: true,
    },
  });

  return savedStory;
};

const unsaveStory = async (userId: string, storyId: string) => {
  const savedStory = await prisma.savedStory.findFirst({
    where: {
      userId,
      storyId,
    },
  });

  if (!savedStory) {
    throw new ApiError(400, "Story not saved");
  }

  await prisma.savedStory.delete({
    where: {
      id: savedStory.id,
    },
  });

  return { message: "Story unsaved successfully" };
};

const getSavedStories = async (userId: string, query: any) => {
  const { page = 1, limit = 10 } = query;
  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const totalCount = await prisma.savedStory.count({
    where: { userId },
  });

  const savedStories = await prisma.savedStory.findMany({
    where: { userId },
    skip,
    take,
    include: {
      story: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
          _count: {
            select: {
              reactions: true,
              comments: true,
            },
          },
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
    data: savedStories.map((saved) => ({
      ...saved.story,
      savedAt: saved.createdAt,
      totalLikes: saved.story._count.reactions,
      totalComments: saved.story._count.comments,
      timeAgo: timeAgo(saved.story.createdAt),
    })),
  };
};

// Admin functions
const approveStory = async (storyId: string, adminId: string) => {
  const story = await prisma.story.update({
    where: { id: storyId },
    data: {
      isApproved: true,
      approvedBy: adminId,
      approvedAt: new Date(),
      rejectedAt: null,
    },
  });

  // Notify story author if not anonymous
  if (story.userId) {
    await prisma.notifications.create({
      data: {
        receiverId: story.userId,
        senderId: adminId,
        title: "Story Approved",
        body: `Your story "${story.title}" has been approved and is now public`,
        read: false,
      },
    });
  }

  return story;
};

const rejectStory = async (storyId: string, adminId: string) => {
  const story = await prisma.story.update({
    where: { id: storyId },
    data: {
      isApproved: false,
      rejectedAt: new Date(),
    },
  });

  // Notify story author if not anonymous
  if (story.userId) {
    await prisma.notifications.create({
      data: {
        receiverId: story.userId,
        senderId: adminId,
        title: "Story Rejected",
        body: `Your story "${story.title}" was not approved`,
        read: false,
      },
    });
  }

  return story;
};

const publishStory = async (storyId: string) => {
  const story = await prisma.story.update({
    where: { id: storyId },
    data: {
      isActive: true,
    },
  });

  return story;
};

const unpublishStory = async (storyId: string) => {
  const story = await prisma.story.update({
    where: { id: storyId },
    data: {
      isActive: false,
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
  getMyStories,
  saveStory,
  unsaveStory,
  getSavedStories,
  approveStory,
  rejectStory,
  publishStory,
  unpublishStory,
};
