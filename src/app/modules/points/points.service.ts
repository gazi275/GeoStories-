import { prisma } from "../../../utils/prisma";
import ApiError from "../../error/ApiErrors";
import { StatusCodes } from "http-status-codes";

// Calculate user level based on points
const calculateLevel = (points: number): number => {
  if (points >= 100000) return 10;
  if (points >= 50000) return 9;
  if (points >= 20000) return 8;
  if (points >= 10000) return 7;
  if (points >= 5000) return 6;
  if (points >= 2000) return 5;
  if (points >= 1000) return 4;
  if (points >= 500) return 3;
  if (points >= 200) return 2;
  return 1;
};

// Check and award badges
const checkAndAwardBadges = async (userId: string): Promise<string[]> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      badges: true,
      storiesWithPoints: true,
      totalStories: true,
      totalShares: true,
      totalComments: true,
      totalLikesGiven: true,
    },
  });

  if (!user) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }

  const newBadges: string[] = [...user.badges];

  // StoryMaster badge: 50 posts that earned points
  if (user.storiesWithPoints >= 50 && !newBadges.includes("StoryMaster")) {
    newBadges.push("StoryMaster");
  }

  // Storyteller badge: 50 posts
  if (user.totalStories >= 50 && !newBadges.includes("Storyteller")) {
    newBadges.push("Storyteller");
  }

  // Socialite badge: 100 shares
  if (user.totalShares >= 100 && !newBadges.includes("Socialite")) {
    newBadges.push("Socialite");
  }

  // Commentator badge: 200 comments
  if (user.totalComments >= 200 && !newBadges.includes("Commentator")) {
    newBadges.push("Commentator");
  }

  // LikeLover badge: 300 likes given
  if (user.totalLikesGiven >= 300 && !newBadges.includes("LikeLover")) {
    newBadges.push("LikeLover");
  }

  // Update badges if new ones were earned
  if (newBadges.length > user.badges.length) {
    await prisma.user.update({
      where: { id: userId },
      data: { badges: newBadges },
    });
  }

  return newBadges;
};

// Add points to user and update level/badges
const addPointsToUser = async (
  userId: string,
  points: number
): Promise<void> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { points: true },
  });

  if (!user) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }

  const newPoints = user.points + points;
  const newLevel = calculateLevel(newPoints);

  await prisma.user.update({
    where: { id: userId },
    data: {
      points: newPoints,
      level: newLevel,
    },
  });

  // Check for new badges
  await checkAndAwardBadges(userId);
};

// Handle share action (registration or story share)
const handleShare = async (
  userId: string,
  shareType: "REGISTRATION" | "STORY",
  storyId?: string
) => {
  const pointsMap = {
    REGISTRATION: 100,
    STORY: 5,
  };

  const pointsEarned = pointsMap[shareType];

  // Create share record
  await prisma.userShare.create({
    data: {
      userId,
      shareType,
      storyId,
      pointsEarned,
    },
  });

  // Update user points and stats
  await prisma.user.update({
    where: { id: userId },
    data: {
      totalShares: { increment: 1 },
    },
  });

  // Add points
  await addPointsToUser(userId, pointsEarned);

  return {
    message: `${shareType} share recorded. You earned ${pointsEarned} points!`,
    pointsEarned,
  };
};

// Handle comment points (1 point if comment > 50 characters)
const handleCommentPoints = async (
  userId: string,
  commentLength: number
): Promise<void> => {
  if (commentLength > 50) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        totalComments: { increment: 1 },
      },
    });

    await addPointsToUser(userId, 1);
  } else {
    // Just increment comment count, no points
    await prisma.user.update({
      where: { id: userId },
      data: {
        totalComments: { increment: 1 },
      },
    });
  }
};

// Get user stats
const getUserStats = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      points: true,
      level: true,
      badges: true,
      totalStories: true,
      totalShares: true,
      totalComments: true,
      totalLikesGiven: true,
      storiesWithPoints: true,
    },
  });

  if (!user) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }

  // Calculate progress to next level
  const levelRanges = [
    { level: 1, min: 0, max: 199 },
    { level: 2, min: 200, max: 499 },
    { level: 3, min: 500, max: 999 },
    { level: 4, min: 1000, max: 1999 },
    { level: 5, min: 2000, max: 4999 },
    { level: 6, min: 5000, max: 9999 },
    { level: 7, min: 10000, max: 19999 },
    { level: 8, min: 20000, max: 49999 },
    { level: 9, min: 50000, max: 99999 },
    { level: 10, min: 100000, max: Infinity },
  ];

  const currentLevelRange = levelRanges.find((r) => r.level === user.level);
  const pointsToNextLevel =
    user.level < 10 ? currentLevelRange!.max + 1 - user.points : 0;

  return {
    ...user,
    currentLevelRange,
    pointsToNextLevel,
  };
};

export const PointsServices = {
  addPointsToUser,
  handleShare,
  handleCommentPoints,
  checkAndAwardBadges,
  getUserStats,
  calculateLevel,
};
