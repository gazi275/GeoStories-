import { prisma } from "../../prisma";
import logger from "../../logger";

/**
 * Update stories to premium based on rating percentage
 * A story becomes premium if like percentage > 79%
 */
export async function updatePremiumStories(): Promise<void> {
  try {
    // Get all active approved stories with ratings
    const stories = await prisma.story.findMany({
      where: {
        isActive: true,
        status: "APPROVED"
      },
      select: {
        id: true,
        title: true,
        likes: true,
        dislikes: true,
        isPremium: true
      }
    });

    let updatedCount = 0;
    let premiumCount = 0;
    let demotedCount = 0;

    for (const story of stories) {
      const totalRatings = story.likes + story.dislikes;
      
      // Skip stories with no ratings
      if (totalRatings === 0) {
        // If story was premium but has no ratings, demote it
        if (story.isPremium) {
          await prisma.story.update({
            where: { id: story.id },
            data: { isPremium: false }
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

      // Update if status changed
      if (shouldBePremium !== story.isPremium) {
        await prisma.story.update({
          where: { id: story.id },
          data: { isPremium: shouldBePremium }
        });

        updatedCount++;
        if (shouldBePremium) {
          premiumCount++;
          logger.info(
            `Story "${story.title}" promoted to premium (${likePercentage.toFixed(2)}% likes)`
          );
        } else {
          demotedCount++;
          logger.info(
            `Story "${story.title}" demoted from premium (${likePercentage.toFixed(2)}% likes)`
          );
        }
      }
    }

    logger.info(
      `Premium stories update completed: ${updatedCount} stories updated (${premiumCount} promoted, ${demotedCount} demoted)`
    );
  } catch (error) {
    logger.error("Failed to update premium stories:", error);
    throw error;
  }
}
