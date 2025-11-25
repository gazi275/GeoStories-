import { prisma } from "../../../utils/prisma";

const getDashboardAnalytics = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Get current year start and end dates
  const yearStart = new Date(today.getFullYear(), 0, 1);
  const yearEnd = new Date(today.getFullYear(), 11, 31, 23, 59, 59);

  // Parallel queries for better performance
  const [
    totalUsers,
    totalActiveUsers,
    totalStories,
    totalComments,
    totalReportedStories,
    totalReportedComments,
    newUsersToday,
    newStoriesToday,
    totalBannedUsers,
    weeklyStories,
    storiesByTags,
  ] = await Promise.all([
    // Total users
    prisma.user.count(),

    // Total active users (verified and not banned)
    prisma.user.count({
      where: {
        isVerified: true,
        isBanned: false,
      },
    }),

    // Total stories
    prisma.story.count({
      where: {
        isActive: true,
      },
    }),

    // Total comments
    prisma.comment.count(),

    // Total reported stories
    prisma.storyReport.count(),

    // Total reported comments
    prisma.commentReport.count(),

    // New users today
    prisma.user.count({
      where: {
        createdAt: {
          gte: today,
          lt: tomorrow,
        },
      },
    }),

    // New stories today
    prisma.story.count({
      where: {
        createdAt: {
          gte: today,
          lt: tomorrow,
        },
      },
    }),

    // Total banned users
    prisma.user.count({
      where: {
        isBanned: true,
      },
    }),

    // Weekly stories for current year
    getWeeklyStoriesForYear(yearStart, yearEnd),

    // Stories by tags
    getStoriesByTags(),
  ]);

  return {
    totalUsers,
    totalActiveUsers,
    totalStories,
    totalComments,
    totalReportedStories,
    totalReportedComments,
    newUsersToday,
    newStoriesToday,
    totalBannedUsers,
    weeklyStories,
    storiesByTags,
  };
};

// Helper function to get weekly stories for the year
const getWeeklyStoriesForYear = async (yearStart: Date, yearEnd: Date) => {
  const stories = await prisma.story.findMany({
    where: {
      createdAt: {
        gte: yearStart,
        lte: yearEnd,
      },
    },
    select: {
      createdAt: true,
    },
  });

  // Group stories by week
  const weeklyData: { [key: string]: number } = {};
  
  stories.forEach((story) => {
    const weekNumber = getWeekNumber(story.createdAt);
    const key = `Week ${weekNumber}`;
    weeklyData[key] = (weeklyData[key] || 0) + 1;
  });

  // Convert to array format
  return Object.entries(weeklyData).map(([week, count]) => ({
    week,
    count,
  }));
};

// Helper function to get week number
const getWeekNumber = (date: Date): number => {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
};

// Helper function to get stories by tags
const getStoriesByTags = async () => {
  const stories = await prisma.story.findMany({
    where: {
      isActive: true,
    },
    select: {
      tags: true,
    },
  });

  // Count stories by each tag
  const tagCounts: { [key: string]: number } = {};
  
  stories.forEach((story) => {
    if (story.tags && Array.isArray(story.tags)) {
      story.tags.forEach((tag) => {
        if (tag) {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        }
      });
    }
  });

  // Convert to array format and sort by count descending
  return Object.entries(tagCounts)
    .map(([tag, count]) => ({
      tag,
      count,
    }))
    .sort((a, b) => b.count - a.count);
};

export const AnalyticsServices = {
  getDashboardAnalytics,
};
