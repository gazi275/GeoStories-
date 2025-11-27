import { Story } from "@prisma/client";
import { prisma } from "../../../utils/prisma";
import ApiError from "../../error/ApiErrors";
import {
  calculateDistanceInMiles,
  formatDistanceInMiles,
  getCoordinatesFromPlace,
  isWithinRadius,
} from "../../helper/geolocation";
import { timeAgo } from "../../helper/timeFormatter";
import { FollowerServices } from "../follower/follower.service";
import { getImageUrl } from "../../helper/uploadFile";

// Helper function to calculate rating stats
const calculateRatingStats = (likes: number, dislikes: number) => {
  const totalRatings = likes + dislikes;
  const likePercentage = totalRatings > 0 ? ((likes / totalRatings) * 100).toFixed(2) : "0.00";
  
  return {
    likes,
    dislikes,
    totalRatings,
    likePercentage: parseFloat(likePercentage),
  };
};

// Helper function to calculate reaction weights
const getReactionWeight = (reactionType: string): number => {
  const weights: { [key: string]: number } = {
    UNLIKE: 0,
    LIKE_LOW: 25,
    LIKE_MEDIUM: 50,
    LIKE_HIGH: 75,
    LIKE_VERY_HIGH: 100,
  };
  return weights[reactionType] || 0;
};

// Calculate average reaction score and corresponding type
const calculateAverageReaction = (reactions: any[]) => {
  if (!reactions || reactions.length === 0) {
    return {
      averageScore: 0,
      averageReactionType: "UNLIKE",
      totalReactions: 0,
      reactionBreakdown: {
        UNLIKE: 0,
        LIKE_LOW: 0,
        LIKE_MEDIUM: 0,
        LIKE_HIGH: 0,
        LIKE_VERY_HIGH: 0,
      },
    };
  }

  // Count reactions by type
  const reactionBreakdown = {
    UNLIKE: 0,
    LIKE_LOW: 0,
    LIKE_MEDIUM: 0,
    LIKE_HIGH: 0,
    LIKE_VERY_HIGH: 0,
  };

  reactions.forEach((reaction) => {
    const type = reaction.type as keyof typeof reactionBreakdown;
    if (reactionBreakdown.hasOwnProperty(type)) {
      reactionBreakdown[type]++;
    }
  });

  // Calculate weighted average
  let totalWeightedScore = 0;
  let totalReactions = reactions.length;

  Object.entries(reactionBreakdown).forEach(([type, count]) => {
    const weight = getReactionWeight(type);
    totalWeightedScore += count * weight;
  });

  const averageScore = totalReactions > 0 ? totalWeightedScore / totalReactions : 0;

  // Determine reaction type based on average score
  let averageReactionType = "UNLIKE";
  if (averageScore >= 80) {
    averageReactionType = "LIKE_VERY_HIGH"; // 100%
  } else if (averageScore >= 60) {
    averageReactionType = "LIKE_HIGH"; // 75%
  } else if (averageScore >= 40) {
    averageReactionType = "LIKE_MEDIUM"; // 50%
  } else if (averageScore >= 20) {
    averageReactionType = "LIKE_LOW"; // 25%
  } else {
    averageReactionType = "UNLIKE"; // 0%
  }

  return {
    averageScore: Math.round(averageScore * 100) / 100, // Round to 2 decimals
    averageReactionType,
    totalReactions,
    reactionBreakdown,
  };
};

const notifyNearbyUsers = async (
  storyId: string,
  storyAuthorId: string,
  lat: number,
  lon: number
) => {
  try {
    const nearbyUsers = await prisma.user.findMany({
      where: {
        AND: [
          { id: { not: storyAuthorId } },
          { latitude: { not: null } },
          { longitude: { not: null } },
        ],
      },
      select: {
        id: true,
        name: true,
        latitude: true,
        longitude: true,
      },
    });

    const usersToNotify = nearbyUsers.filter((user) => {
      if (user.latitude && user.longitude) {
        return isWithinRadius(lat, lon, user.latitude, user.longitude, 2);
      }
      return false;
    });

    if (usersToNotify.length > 0) {
      await prisma.notifications.createMany({
        data: usersToNotify.map((user) => ({
          receiverId: user.id,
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
const createStory = async (payload: any, userId?: string, image?: any) => {
  // Handle image upload
  const storyImageUrl = await getImageUrl(image);

  // Parse form-data string values to correct types
  const parsedPayload = { ...payload };
  
  // Convert latitude and longitude from string to Float
  if (parsedPayload.latitude !== undefined && parsedPayload.latitude !== null && parsedPayload.latitude !== '') {
    parsedPayload.latitude = parseFloat(parsedPayload.latitude);
  } else {
    delete parsedPayload.latitude;
  }
  
  if (parsedPayload.longitude !== undefined && parsedPayload.longitude !== null && parsedPayload.longitude !== '') {
    parsedPayload.longitude = parseFloat(parsedPayload.longitude);
  } else {
    delete parsedPayload.longitude;
  }
  
  // Convert boolean strings to actual booleans
  if (parsedPayload.isAnonymous !== undefined) {
    parsedPayload.isAnonymous = parsedPayload.isAnonymous === 'true' || parsedPayload.isAnonymous === true;
  }
  
  if (parsedPayload.isPGContent !== undefined) {
    parsedPayload.isPGContent = parsedPayload.isPGContent === 'true' || parsedPayload.isPGContent === true;
  }
  
  if (parsedPayload.isRContent !== undefined) {
    parsedPayload.isRContent = parsedPayload.isRContent === 'true' || parsedPayload.isRContent === true;
  }

  // Parse tags if it's a string
  if (parsedPayload.tags && typeof parsedPayload.tags === 'string') {
    try {
      // Try to parse as JSON array first
      parsedPayload.tags = JSON.parse(parsedPayload.tags);
    } catch (error) {
      // If not valid JSON, split by comma and clean up
      parsedPayload.tags = parsedPayload.tags
        .replace(/^\[|\]$/g, '') // Remove leading [ and trailing ]
        .split(',')
        .map((tag: string) => tag.trim())
        .filter((tag: string) => tag.length > 0); // Remove empty strings
    }
  }

  // Ensure tags is always an array
  if (!Array.isArray(parsedPayload.tags)) {
    parsedPayload.tags = [];
  }

  const storyData: any = {
    title: parsedPayload.title,
    description: parsedPayload.description,
    image: storyImageUrl ?? parsedPayload.image, // Use uploaded image or provided URL
    latitude: parsedPayload.latitude,
    longitude: parsedPayload.longitude,
    imageLink: parsedPayload.imageLink,
    tags: parsedPayload.tags || [],
    source: parsedPayload.source,
    placeName: parsedPayload.placeName,
    isAnonymous: parsedPayload.isAnonymous || false,
    isPGContent: parsedPayload.isPGContent || false,
    isRContent: parsedPayload.isRContent || false,
    imageDescription: parsedPayload.imageDescription,

  };

  if ( !userId) {
    storyData.isAnonymous = true;
    }

  if (!parsedPayload.isAnonymous) {
    storyData.userId = userId;
  }

  const story = await prisma.story.create({
    data: storyData,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true 
      },
    },
  }
  });

  // Increment totalStories for the user
  if (userId) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        totalStories: { increment: 1 },
      },
    });
  }

  if (story.latitude && story.longitude && userId) {
    notifyNearbyUsers(story.id, userId, story.latitude, story.longitude);
  }

  return story;
};
const getAllStorys = async (query: any, userId?: string) => {
  const {
    page = 1,
    limit = 10,
    search,
    latitude,
    longitude,
    radius = 5,
    status,
    userId: filterByUserId,
    sortBy,
  } = query;

  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const whereConditions: any = {};

  // Only filter by isActive if status is not explicitly provided
  if (status === undefined) {
    whereConditions.isActive = true;
    whereConditions.status = "APPROVED"; // Default to showing only approved stories
  } else {
    // If status is provided, filter by that status
    whereConditions.status = status;
    // Don't filter by isActive when status is explicitly provided
  }

  if (search) {
    whereConditions.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { tags: { has: search } },
    ];
  }

  if (filterByUserId) {
    whereConditions.userId = filterByUserId;
  }

  // Determine orderBy based on sortBy parameter
  let orderBy: any = { createdAt: "desc" }; // Default: newest first
  
  if (sortBy === "newest") {
    orderBy = { createdAt: "desc" };
  } else if (sortBy === "mostLiked") {
    orderBy = { likes: "desc" };
  } else if (sortBy === "mostCommented") {
    // For most commented, we'll sort in memory after fetching
    orderBy = { createdAt: "desc" };
  }
  // For "topRated" and "trending", we'll sort in memory after calculating ratings

  let stories: any[] = [];
  let totalCount = 0;

  // Check if lat/lon coordinates are provided
  if (latitude && longitude) {
    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);
    const searchRadius = parseFloat(radius);

    if (isNaN(lat) || isNaN(lon)) {
      throw new ApiError(400, "Invalid latitude or longitude values");
    }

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
      orderBy,
    });

    const filteredStories = allStories.filter((story) => {
      if (story.latitude && story.longitude) {
        return isWithinRadius(
          lat,
          lon,
          story.latitude,
          story.longitude,
          searchRadius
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
      orderBy,
    });
  }

  // Fetch current user's location once (optimization)
  let currentUser = null;
  if (userId) {
    currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { latitude: true, longitude: true },
    });
  }

  const enrichedStories = await Promise.all(
    stories.map(async (story) => {
      let distance = null;
      let isFollowing = false;

      if (userId && currentUser) {
        // Calculate distance if both user and story have coordinates
        if (
          currentUser.latitude &&
          currentUser.longitude &&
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
          isFollowing = await FollowerServices.checkIsFollowing(
            userId,
            story.userId
          );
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
        status: story.status,
        isActive: story.isActive,
        isPremium: story.isPremium,
        rating: calculateRatingStats(story.likes, story.dislikes),
        reactionStats: calculateAverageReaction(story.reactions),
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
        latitude: story.latitude,
        longitude: story.longitude,
      };
    })
  );

  // Apply custom sorting based on sortBy parameter
  let sortedStories = [...enrichedStories];
  
  if (sortBy === "topRated") {
    // Sort by like percentage (highest first), then by total ratings
    sortedStories.sort((a, b) => {
      if (b.rating.likePercentage !== a.rating.likePercentage) {
        return b.rating.likePercentage - a.rating.likePercentage;
      }
      return b.rating.totalRatings - a.rating.totalRatings;
    });
  } else if (sortBy === "trending") {
    // Calculate trending score: (reactions * 3) + (comments * 2) + recency bonus
    const now = new Date().getTime();
    sortedStories.sort((a, b) => {
      // Recency: stories within last 24h get bonus points
      const aDaysOld = (now - new Date(a.createdAt).getTime()) / (1000 * 60 * 60 * 24);
      const bDaysOld = (now - new Date(b.createdAt).getTime()) / (1000 * 60 * 60 * 24);
      const aRecencyBonus = aDaysOld <= 1 ? 10 : aDaysOld <= 7 ? 5 : 0;
      const bRecencyBonus = bDaysOld <= 1 ? 10 : bDaysOld <= 7 ? 5 : 0;
      
      // Trending score = (reactions * 3) + (comments * 2) + recency bonus
      const aTrendingScore = (a.totalLikes * 3) + (a.totalComments * 2) + aRecencyBonus;
      const bTrendingScore = (b.totalLikes * 3) + (b.totalComments * 2) + bRecencyBonus;
      
      return bTrendingScore - aTrendingScore;
    });
  } else if (sortBy === "mostCommented") {
    // Sort by total comments (highest first)
    sortedStories.sort((a, b) => b.totalComments - a.totalComments);
  }
  // For "newest", "mostLiked" - already sorted by database orderBy

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / Number(limit)),
    },
    data: sortedStories,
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
          savedBy: true,
        },
      },
    },
  });

  if (!story) {
    throw new ApiError(400, "Story not found");
  }

  // Get share count for this story
  const shareCount = await prisma.userShare.count({
    where: {
      storyId: id,
      shareType: "STORY",
    },
  });

  let distance = null;
  let isFollowing = false;
  let isReacted = false;
  let isReported = false;
  let isSaved = false;
  let userReactionType = null;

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
      isFollowing = await FollowerServices.checkIsFollowing(
        userId,
        story.userId
      );
    }

    // Check if user has reacted to this story
    const userReaction = await prisma.reaction.findFirst({
      where: {
        storyId: id,
        userId: userId,
      },
    });
    isReacted = !!userReaction;
    userReactionType = userReaction?.type || null;

    // Check if user has reported this story
    const userReport = await prisma.storyReport.findFirst({
      where: {
        storyId: id,
        userId: userId,
      },
    });
    isReported = !!userReport;

    // Check if user has saved this story
    const savedStory = await prisma.savedStory.findFirst({
      where: {
        storyId: id,
        userId: userId,
      },
    });
    isSaved = !!savedStory;
  }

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

  // Calculate average reaction with detailed breakdown
  const reactionStats = calculateAverageReaction(story.reactions);

  return {
    id: story.id,
    userId: story.userId,
    title: story.title,
    description: story.description,
    image: story.image,
    imageLink: story.imageLink,
    longitude: story.longitude,
    latitude: story.latitude,
    tags: story.tags,
    source: story.source,
    placeName: story.placeName,
    isAnonymous: story.isAnonymous,
    status: story.status,
    isActive: story.isActive,
    isPremium: story.isPremium,
    isPGContent: story.isPGContent,
    isRContent: story.isRContent,
    approvedBy: story.approvedBy,
    approvedAt: story.approvedAt,
    rejectedAt: story.rejectedAt,
    pointsEarned: story.pointsEarned,
    likes: story.likes,
    dislikes: story.dislikes,
    rating: calculateRatingStats(story.likes, story.dislikes),
    reactionStats: {
      ...reactionStats,
      detailedReactions: reactionsByType,
    },
    author: story.isAnonymous
      ? null
      : {
          id: story.user?.id,
          name: story.user?.name,
          email: story.user?.email,
          image: story.user?.image,
          latitude: story.user?.latitude,
          longitude: story.user?.longitude,
        },
    totalLikes: story._count.reactions,
    totalComments: story._count.comments,
    totalSaves: story._count.savedBy,
    totalShares: shareCount,
    reactions: reactionsByType,
    comments: story.comments.map((comment) => {
      // Check if logged in user reacted to this comment
      const userCommentReaction = userId 
        ? comment.commentReactions.find(r => r.userId === userId && r.commentId === comment.id)
        : null;

      return {
        id: comment.id,
        content: comment.content,
        user: comment.user,
        totalReplies: comment._count.replies,
        totalReactions: comment._count.commentReactions,
        isReacted: !!userCommentReaction,
        replies: comment.replies.map((reply) => {
          // Check if logged in user reacted to this reply
          const userReplyReaction = userId
            ? reply.commentReactions.find(r => r.userId === userId && r.replyId === reply.id)
            : null;

          return {
            id: reply.id,
            commentId: reply.commentId,
            replyToId: reply.replyToId,
            userId: reply.userId,
            content: reply.content,
            user: reply.user,
            totalReactions: reply.commentReactions.length,
            isReacted: !!userReplyReaction,
            reactions: reply.commentReactions,
            createdAt: reply.createdAt,
            updatedAt: reply.updatedAt,
            timeAgo: timeAgo(reply.createdAt),
          };
        }),
        reactions: comment.commentReactions,
        createdAt: comment.createdAt,
        timeAgo: timeAgo(comment.createdAt),
      };
    }),
    timeAgo: timeAgo(story.createdAt),
    distance,
    isFollowing,
    isReacted,
    userReactionType,
    isReported,
    isSaved,
    createdAt: story.createdAt,
    updatedAt: story.updatedAt,
    imageDescription: story.imageDescription
  };
};
const updateStory = async (id: string, payload: Partial<Story>, userId: string, image?: any) => {
  // Check if story exists and belongs to the user
  const existingStory = await prisma.story.findUnique({
    where: { id },
  });

  if (!existingStory) {
    throw new ApiError(404, "Story not found");
  }

  // Check ownership - only the story creator can update
  if (existingStory.userId !== userId) {
    throw new ApiError(403, "You are not authorized to update this story");
  }

  // Handle image upload if provided
  const storyImageUrl = await getImageUrl(image);

  // Parse form-data string values to correct types
  const parsedPayload: any = { ...payload };
  
  // Convert latitude and longitude from string to Float
  if (parsedPayload.latitude !== undefined && parsedPayload.latitude !== null && parsedPayload.latitude !== '') {
    parsedPayload.latitude = parseFloat(parsedPayload.latitude);
  } else {
    delete parsedPayload.latitude;
  }
  
  if (parsedPayload.longitude !== undefined && parsedPayload.longitude !== null && parsedPayload.longitude !== '') {
    parsedPayload.longitude = parseFloat(parsedPayload.longitude);
  } else {
    delete parsedPayload.longitude;
  }
  
  // Convert boolean strings to actual booleans
  if (parsedPayload.isAnonymous !== undefined) {
    parsedPayload.isAnonymous = parsedPayload.isAnonymous === 'true' || parsedPayload.isAnonymous === true;
  }
  
  if (parsedPayload.isPGContent !== undefined) {
    parsedPayload.isPGContent = parsedPayload.isPGContent === 'true' || parsedPayload.isPGContent === true;
  }
  
  if (parsedPayload.isRContent !== undefined) {
    parsedPayload.isRContent = parsedPayload.isRContent === 'true' || parsedPayload.isRContent === true;
  }

  if (parsedPayload.isActive !== undefined) {
    parsedPayload.isActive = parsedPayload.isActive === 'true' || parsedPayload.isActive === true;
  }

  // Parse status if provided
  if (parsedPayload.status && typeof parsedPayload.status === 'string') {
    const validStatuses = ["PENDING", "APPROVED", "REJECTED"];
    if (validStatuses.includes(parsedPayload.status.toUpperCase())) {
      parsedPayload.status = parsedPayload.status.toUpperCase();
    }
  }

  // Parse tags if it's a string
  if (parsedPayload.tags && typeof parsedPayload.tags === 'string') {
    try {
      // Try to parse as JSON array first
      parsedPayload.tags = JSON.parse(parsedPayload.tags);
    } catch (error) {
      // If not valid JSON, split by comma and clean up
      parsedPayload.tags = parsedPayload.tags
        .replace(/^\[|\]$/g, '') // Remove leading [ and trailing ]
        .split(',')
        .map((tag: string) => tag.trim())
        .filter((tag: string) => tag.length > 0); // Remove empty strings
    }
  }

  // Ensure tags is always an array if provided
  if (parsedPayload.tags && !Array.isArray(parsedPayload.tags)) {
    parsedPayload.tags = [];
  }

  const updateData: any = { ...parsedPayload };
  
  // If new image uploaded, use it
  if (storyImageUrl) {
    updateData.image = storyImageUrl;
  }

  const story = await prisma.story.update({
    where: { id },
    data: updateData,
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

  // Get current user's location for distance calculation
  const currentUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { latitude: true, longitude: true },
  });

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / Number(limit)),
    },
    data: stories.map((story) => {
      let distance = null;
      
      // Calculate distance if both user and story have coordinates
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

      return {
        ...story,
        totalLikes: story._count.reactions,
        totalComments: story._count.comments,
        timeAgo: timeAgo(story.createdAt),
        distance,
      };
    }),
  };
};

const saveStory = async (userId: string, storyId: string) => {
  const story = await prisma.story.findUnique({
    where: { id: storyId },
  });

  if (!story) {
    throw new ApiError(404, "Story not found");
  }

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
              latitude: true,
              longitude: true,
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

  // Get current user's location for distance calculation
  const currentUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { latitude: true, longitude: true },
  });

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / Number(limit)),
    },
    data: savedStories.map((saved) => {
      let distance = null;
      
      // Calculate distance if both user and story have coordinates
      if (
        currentUser?.latitude &&
        currentUser?.longitude &&
        saved.story.latitude &&
        saved.story.longitude
      ) {
        const distInMiles = calculateDistanceInMiles(
          currentUser.latitude,
          currentUser.longitude,
          saved.story.latitude,
          saved.story.longitude
        );
        distance = formatDistanceInMiles(distInMiles);
      }

      return {
        ...saved.story,
        savedAt: saved.createdAt,
        totalLikes: saved.story._count.reactions,
        totalComments: saved.story._count.comments,
        timeAgo: timeAgo(saved.story.createdAt),
        distance,
      };
    }),
  };
};

// Update story status (PENDING, APPROVED, REJECTED)
// When APPROVED: isActive = true
// When PENDING or REJECTED: isActive = false
const updateStoryStatus = async (storyId: string, newStatus: "PENDING" | "APPROVED" | "REJECTED", adminId: string) => {
  const story = await prisma.story.findUnique({
    where: { id: storyId },
  });

  if (!story) {
    throw new ApiError(404, "Story not found");
  }

  const updateData: any = {
    status: newStatus,
    isActive: newStatus === "APPROVED", // Only APPROVED stories are active
  };

  if (newStatus === "APPROVED") {
    updateData.approvedBy = adminId;
    updateData.approvedAt = new Date();
    updateData.rejectedAt = null;
  } else if (newStatus === "REJECTED") {
    updateData.rejectedAt = new Date();
  }

  const updatedStory = await prisma.story.update({
    where: { id: storyId },
    data: updateData,
  });

  // Send notification to story author
  if (updatedStory.userId) {
    const notificationMessages = {
      APPROVED: `Your story "${story.title}" has been approved and is now active`,
      REJECTED: `Your story "${story.title}" has been rejected`,
      PENDING: `Your story "${story.title}" status has been changed to pending`,
    };

    await prisma.notifications.create({
      data: {
        receiverId: updatedStory.userId,
        senderId: adminId,
        title: `Story ${newStatus}`,
        body: notificationMessages[newStatus],
        read: false,
      },
    });
  }

  return updatedStory;
};

// Get stories by status
const getStoriesByStatus = async (statusParam: "PENDING" | "APPROVED" | "REJECTED", query: any) => {
  const { page = 1, limit = 10 } = query;
  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const totalCount = await prisma.story.count({
    where: { status: statusParam as any },
  });

  const stories = await prisma.story.findMany({
    where: { status: statusParam as any },
    skip,
    take,
    include: { 
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
        },
      },
      approvedByUser: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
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
    data: stories.map((story: any) => ({
      ...story,
      totalLikes: story._count.reactions,
      totalComments: story._count.comments,
      timeAgo: timeAgo(story.createdAt),
    })),
  };
};

// Admin can update any story without ownership check
const adminUpdateStory = async (id: string, payload: Partial<Story>, image?: any) => {
  // Check if story exists
  const existingStory = await prisma.story.findUnique({
    where: { id },
  });

  if (!existingStory) {
    throw new ApiError(404, "Story not found");
  }

  // Handle image upload if provided
  const storyImageUrl = await getImageUrl(image);

  // Parse form-data string values to correct types
  const parsedPayload: any = { ...payload };
  
  // Convert latitude and longitude from string to Float
  if (parsedPayload.latitude !== undefined && parsedPayload.latitude !== null && parsedPayload.latitude !== '') {
    parsedPayload.latitude = parseFloat(parsedPayload.latitude);
  } else {
    delete parsedPayload.latitude;
  }
  
  if (parsedPayload.longitude !== undefined && parsedPayload.longitude !== null && parsedPayload.longitude !== '') {
    parsedPayload.longitude = parseFloat(parsedPayload.longitude);
  } else {
    delete parsedPayload.longitude;
  }
  
  // Convert boolean strings to actual booleans
  if (parsedPayload.isAnonymous !== undefined) {
    parsedPayload.isAnonymous = parsedPayload.isAnonymous === 'true' || parsedPayload.isAnonymous === true;
  }
  
  if (parsedPayload.isPGContent !== undefined) {
    parsedPayload.isPGContent = parsedPayload.isPGContent === 'true' || parsedPayload.isPGContent === true;
  }
  
  if (parsedPayload.isRContent !== undefined) {
    parsedPayload.isRContent = parsedPayload.isRContent === 'true' || parsedPayload.isRContent === true;
  }

  if (parsedPayload.isActive !== undefined) {
    parsedPayload.isActive = parsedPayload.isActive === 'true' || parsedPayload.isActive === true;
  }

  // Parse status if provided
  if (parsedPayload.status && typeof parsedPayload.status === 'string') {
    const validStatuses = ["PENDING", "APPROVED", "REJECTED"];
    if (validStatuses.includes(parsedPayload.status.toUpperCase())) {
      parsedPayload.status = parsedPayload.status.toUpperCase();
    }
  }

  // Parse tags if it's a string
  if (parsedPayload.tags && typeof parsedPayload.tags === 'string') {
    try {
      // Try to parse as JSON array first
      parsedPayload.tags = JSON.parse(parsedPayload.tags);
    } catch (error) {
      // If not valid JSON, split by comma and clean up
      parsedPayload.tags = parsedPayload.tags
        .replace(/^\[|\]$/g, '') // Remove leading [ and trailing ]
        .split(',')
        .map((tag: string) => tag.trim())
        .filter((tag: string) => tag.length > 0); // Remove empty strings
    }
  }

  // Ensure tags is always an array if provided
  if (parsedPayload.tags && !Array.isArray(parsedPayload.tags)) {
    parsedPayload.tags = [];
  }

  const updateData: any = { ...parsedPayload };
  
  // If new image uploaded, use it
  if (storyImageUrl) {
    updateData.image = storyImageUrl;
  }

  const story = await prisma.story.update({
    where: { id },
    data: updateData,
  });
  return story;
};

// Rate a story (like or dislike)
const rateStory = async (
  storyId: string,
  userId: string,
  ratingType: "LIKE" | "DISLIKE"
) => {
  // Check if story exists
  const story = await prisma.story.findUnique({
    where: { id: storyId },
  });

  if (!story) {
    throw new ApiError(404, "Story not found");
  }

  // Check if user already rated this story
  const existingRating = await prisma.storyRating.findUnique({
    where: {
      storyId_userId: {
        storyId,
        userId,
      },
    },
  });

  if (existingRating) {
    // If rating type is same, remove the rating
    if (existingRating.ratingType === ratingType) {
      await prisma.storyRating.delete({
        where: { id: existingRating.id },
      });

      // Update story counts
      await prisma.story.update({
        where: { id: storyId },
        data: {
          [ratingType === "LIKE" ? "likes" : "dislikes"]: {
            decrement: 1,
          },
        },
      });

      return { message: "Rating removed successfully" };
    }

    // Change rating type
    await prisma.storyRating.update({
      where: { id: existingRating.id },
      data: { ratingType },
    });

    // Update story counts
    await prisma.story.update({
      where: { id: storyId },
      data: {
        likes: {
          [ratingType === "LIKE" ? "increment" : "decrement"]: 1,
        },
        dislikes: {
          [ratingType === "DISLIKE" ? "increment" : "decrement"]: 1,
        },
      },
    });

    return { message: "Rating updated successfully" };
  }

  // Create new rating
  await prisma.storyRating.create({
    data: {
      storyId,
      userId,
      ratingType,
    },
  });

  // Update story counts
  await prisma.story.update({
    where: { id: storyId },
    data: {
      [ratingType === "LIKE" ? "likes" : "dislikes"]: {
        increment: 1,
      },
    },
  });

  return { message: "Story rated successfully" };
};

// Get story rating stats
const getStoryRatingStats = async (storyId: string) => {
  const story = await prisma.story.findUnique({
    where: { id: storyId },
    select: {
      likes: true,
      dislikes: true,
      isPremium: true,
    },
  });

  if (!story) {
    throw new ApiError(404, "Story not found");
  }

  const totalRatings = story.likes + story.dislikes;
  const likePercentage =
    totalRatings > 0 ? ((story.likes / totalRatings) * 100).toFixed(2) : "0.00";

  return {
    likes: story.likes,
    dislikes: story.dislikes,
    totalRatings,
    likePercentage: parseFloat(likePercentage),
    isPremium: story.isPremium,
  };
};

// Get user's rating for a story
const getUserStoryRating = async (storyId: string, userId: string) => {
  const rating = await prisma.storyRating.findUnique({
    where: {
      storyId_userId: {
        storyId,
        userId,
      },
    },
    select: {
      ratingType: true,
    },
  });

  return rating ? { ratingType: rating.ratingType } : null;
};

const getUserStories = async (userId: string, query: any) => {
  const {
    page = 1,
    limit = 10,
    sortBy,
  } = query;

  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  // Determine orderBy based on sortBy parameter
  let orderBy: any = { createdAt: "desc" }; // Default: newest first
  
  if (sortBy === "oldest") {
    orderBy = { createdAt: "asc" };
  } else if (sortBy === "mostLiked") {
    orderBy = { likes: "desc" };
  }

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
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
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
    orderBy,
  });

  const enrichedStories = stories.map((story) => {
    return {
      id: story.id,
      title: story.title,
      description: story.description,
      image: story.image,
      imageLink: story.imageLink,
      tags: story.tags,
      placeName: story.placeName,
      isAnonymous: story.isAnonymous,
      status: story.status,
      isActive: story.isActive,
      isPremium: story.isPremium,
      rating: calculateRatingStats(story.likes, story.dislikes),
      reactionStats: calculateAverageReaction(story.reactions),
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
      createdAt: story.createdAt,
      updatedAt: story.updatedAt,
    };
  });

  // Apply custom sorting based on sortBy parameter
  let sortedStories = [...enrichedStories];
  
  if (sortBy === "topRated") {
    // Sort by like percentage (highest first), then by total ratings
    sortedStories.sort((a, b) => {
      if (b.rating.likePercentage !== a.rating.likePercentage) {
        return b.rating.likePercentage - a.rating.likePercentage;
      }
      return b.rating.totalRatings - a.rating.totalRatings;
    });
  } else if (sortBy === "trending") {
    // Calculate trending score: (reactions * 3) + (comments * 2) + recency bonus
    const now = new Date().getTime();
    sortedStories.sort((a, b) => {
      // Recency: stories within last 24h get bonus points
      const aDaysOld = (now - new Date(a.createdAt).getTime()) / (1000 * 60 * 60 * 24);
      const bDaysOld = (now - new Date(b.createdAt).getTime()) / (1000 * 60 * 60 * 24);
      const aRecencyBonus = aDaysOld <= 1 ? 10 : aDaysOld <= 7 ? 5 : 0;
      const bRecencyBonus = bDaysOld <= 1 ? 10 : bDaysOld <= 7 ? 5 : 0;
      
      // Trending score = (reactions * 3) + (comments * 2) + recency bonus
      const aTrendingScore = (a.totalLikes * 3) + (a.totalComments * 2) + aRecencyBonus;
      const bTrendingScore = (b.totalLikes * 3) + (b.totalComments * 2) + bRecencyBonus;
      
      return bTrendingScore - aTrendingScore;
    });
  } else if (sortBy === "mostCommented") {
    // Sort by total comments (highest first)
    sortedStories.sort((a, b) => b.totalComments - a.totalComments);
  }

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / Number(limit)),
    },
    data: sortedStories,
  };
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
  updateStoryStatus,
  getStoriesByStatus,
  adminUpdateStory,
  rateStory,
  getStoryRatingStats,
  getUserStoryRating,
  getUserStories,
};