"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updatePremiumStories = updatePremiumStories;
const prisma_1 = require("../../prisma");
const logger_1 = __importDefault(require("../../logger"));
const points_service_1 = require("../../../app/modules/points/points.service");
/**
 * Update stories to premium based on rating percentage
 * A story becomes premium if like percentage > 79%
 * Also award points to story author: points_earned = rating%/2
 */
function updatePremiumStories() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Get all active approved stories with ratings
            const stories = yield prisma_1.prisma.story.findMany({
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
                        yield prisma_1.prisma.story.update({
                            where: { id: story.id },
                            data: { isPremium: false, pointsEarned: 0 }
                        });
                        demotedCount++;
                        logger_1.default.info(`Story "${story.title}" demoted from premium (no ratings)`);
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
                    yield prisma_1.prisma.story.update({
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
                            yield points_service_1.PointsServices.addPointsToUser(story.userId, pointsDifference);
                            pointsAwarded += pointsDifference;
                            // Increment storiesWithPoints if this is first time story earns points
                            if (story.pointsEarned === 0) {
                                yield prisma_1.prisma.user.update({
                                    where: { id: story.userId },
                                    data: {
                                        storiesWithPoints: { increment: 1 }
                                    }
                                });
                            }
                            logger_1.default.info(`Story "${story.title}" awarded ${pointsDifference} points (${likePercentage.toFixed(2)}% likes)`);
                        }
                    }
                    updatedCount++;
                    if (shouldBePremium && !story.isPremium) {
                        premiumCount++;
                        logger_1.default.info(`Story "${story.title}" promoted to premium (${likePercentage.toFixed(2)}% likes)`);
                    }
                    else if (!shouldBePremium && story.isPremium) {
                        demotedCount++;
                        // Decrement storiesWithPoints if story loses premium status
                        if (story.userId && story.pointsEarned > 0) {
                            yield prisma_1.prisma.user.update({
                                where: { id: story.userId },
                                data: {
                                    storiesWithPoints: { decrement: 1 }
                                }
                            });
                        }
                        logger_1.default.info(`Story "${story.title}" demoted from premium (${likePercentage.toFixed(2)}% likes)`);
                    }
                }
            }
            logger_1.default.info(`Premium stories update completed: ${updatedCount} stories updated (${premiumCount} promoted, ${demotedCount} demoted, ${pointsAwarded} points awarded)`);
        }
        catch (error) {
            logger_1.default.error("Failed to update premium stories:", error);
            throw error;
        }
    });
}
