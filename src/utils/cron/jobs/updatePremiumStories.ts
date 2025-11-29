import { prisma } from "../../prisma";
import logger from "../../logger";
import { PointsServices } from "../../../app/modules/points/points.service";
import { CacheService } from "../../redis";

/**
 * Update stories to premium based on rating percentage
 * A story becomes premium if like percentage > 79%
 * Also award points to story author: points_earned = rating%/2
 */
export async function updatePremiumStories(): Promise<void> {
  try {
    // Get all active approved stories with ratings
    const stories = await prisma.story.findMany({
      where: {
        isActive: true,
        status: "APPROVED",
        userId: { not: null }, // Only stories with authors
      },
      select: {
        id: true,
        title: true,
        likes: true,
        dislikes: true,
        isPremium: true,
        pointsEarned: true,
        userId: true,
      },
    });

    let updatedCount = 0;
    let premiumCount = 0;
    let demotedCount = 0;
    let pointsAwarded = 0;

    for (const story of stories) {
      const totalRatings = story.likes + story.dislikes;
      
      // Skip stories with no ratings
      if (totalRatings === 0) {
        // If story was premium but has no ratings, demote it
        if (story.isPremium) {
          await prisma.story.update({
            where: { id: story.id },
            data: { isPremium: false, pointsEarned: 0 }
          });
          demotedCount++;
          logger.info(`Story "${story.title}" demoted from premium (no ratings)`);
        }
        continue;
      }

      // Calculate like percentage
      const likePercentage = (story.likes / totalRatings) * 100;

      // Determine if story should be premium
      const shouldBePremium = likePercentage > 79;

      // Calculate points to award if rating > 79%
      let newPointsEarned = 0;
      if (shouldBePremium) {
        newPointsEarned = Math.round(likePercentage / 2);
      }

      // Update if status changed or points changed
      if (shouldBePremium !== story.isPremium || newPointsEarned !== story.pointsEarned) {
        await prisma.story.update({
          where: { id: story.id },
          data: { 
            isPremium: shouldBePremium,
            pointsEarned: newPointsEarned
          }
        });

        // Award points to user if story became premium or points increased
        if (shouldBePremium && story.userId) {
          const pointsDifference = newPointsEarned - story.pointsEarned;
          
          if (pointsDifference > 0) {
            await PointsServices.addPointsToUser(story.userId, pointsDifference);
            pointsAwarded += pointsDifference;

            // Increment storiesWithPoints if this is first time story earns points
            if (story.pointsEarned === 0) {
              await prisma.user.update({
                where: { id: story.userId },
                data: {
                  storiesWithPoints: { increment: 1 }
                }
              });
            }

            logger.info(
              `Story "${story.title}" awarded ${pointsDifference} points (${likePercentage.toFixed(2)}% likes)`
            );
          }
        }

        updatedCount++;
        if (shouldBePremium && !story.isPremium) {
          premiumCount++;
          logger.info(
            `Story "${story.title}" promoted to premium (${likePercentage.toFixed(2)}% likes)`
          );
        } else if (!shouldBePremium && story.isPremium) {
          demotedCount++;
          // Decrement storiesWithPoints if story loses premium status
          if (story.userId && story.pointsEarned > 0) {
            await prisma.user.update({
              where: { id: story.userId },
              data: {
                storiesWithPoints: { decrement: 1 }
              }
            });
          }
          logger.info(
            `Story "${story.title}" demoted from premium (${likePercentage.toFixed(2)}% likes)`
          );
        }
      }
    }

    logger.info(
      `Premium stories update completed: ${updatedCount} stories updated (${premiumCount} promoted, ${demotedCount} demoted, ${pointsAwarded} points awarded)`
    );

    // Clear relevant caches after updates
    if (updatedCount > 0) {
      await Promise.all([
        CacheService.deletePattern("cache:*/api/v1/stories*"),
        CacheService.deletePattern("cache:*/api/v1/users/*"),
        CacheService.deletePattern("cache:*/api/v1/points*"),
      ]);
      logger.info("Cache cleared after premium stories update");
    }
  } catch (error) {
    logger.error("Failed to update premium stories:", error);
    throw error;
  }
}
