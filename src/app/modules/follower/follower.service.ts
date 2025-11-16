import { prisma } from "../../../utils/prisma";
import ApiError from "../../error/ApiErrors";
import { StatusCodes } from "http-status-codes";

const followUser = async (followerId: string, followeeId: string) => {
  if (followerId === followeeId) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "You cannot follow yourself");
  }

  // Check if followee exists
  const followee = await prisma.user.findUnique({
    where: { id: followeeId },
  });

  if (!followee) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }

  // Check if already following
  const existingFollow = await prisma.followers.findFirst({
    where: {
      followerId,
      followeeId,
    },
  });

  if (existingFollow) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Already following this user");
  }

  // Create follow relationship
  const follow = await prisma.followers.create({
    data: {
      followerId,
      followeeId,
    },
    include: {
      followee: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          bio: true,
        },
      },
    },
  });

  // Create notification for the followed user
  await prisma.notifications.create({
    data: {
      receiverId: followeeId,
      senderId: followerId,
      title: "New Follower",
      body: `${followee.name || "Someone"} started following you`,
      read: false,
    },
  });

  return follow;
};

const unfollowUser = async (followerId: string, followeeId: string) => {
  const existingFollow = await prisma.followers.findFirst({
    where: {
      followerId,
      followeeId,
    },
  });

  if (!existingFollow) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "You are not following this user");
  }

  await prisma.followers.delete({
    where: {
      id: existingFollow.id,
    },
  });

  return { message: "Unfollowed successfully" };
};

const getFollowers = async (userId: string, query: any) => {
  const { page = 1, limit = 10 } = query;
  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const totalCount = await prisma.followers.count({
    where: {
      followeeId: userId,
    },
  });

  const followers = await prisma.followers.findMany({
    where: {
      followeeId: userId,
    },
    skip,
    take,
    include: {
      follower: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          bio: true,
          createdAt: true,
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
    data: followers.map((f) => ({
      ...f.follower,
      followedAt: f.createdAt,
    })),
  };
};

const getFollowing = async (userId: string, query: any) => {
  const { page = 1, limit = 10 } = query;
  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const totalCount = await prisma.followers.count({
    where: {
      followerId: userId,
    },
  });

  const following = await prisma.followers.findMany({
    where: {
      followerId: userId,
    },
    skip,
    take,
    include: {
      followee: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          bio: true,
          createdAt: true,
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
    data: following.map((f) => ({
      ...f.followee,
      followedAt: f.createdAt,
    })),
  };
};

const checkIsFollowing = async (followerId: string, followeeId: string): Promise<boolean> => {
  const follow = await prisma.followers.findFirst({
    where: {
      followerId,
      followeeId,
    },
  });

  return !!follow;
};

export const FollowerServices = {
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
  checkIsFollowing,
};
