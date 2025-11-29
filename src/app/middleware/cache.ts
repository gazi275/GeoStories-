import { NextFunction, Request, Response } from "express";
import logger from "../../utils/logger";
import { CacheService } from "../../utils/redis";

/**
/**
 * ========================================
 * REDIS CACHING STRATEGY
 * ========================================
 * 
 * CACHE PATTERNS:
 * 
 * 1. STORIES:
 *    - GET /api/v1/stories/:id (600s = 10min)
 *    - GET /api/v1/stories (300s = 5min)
 *    - CLEAR ON: create, update, delete story | create/update/delete comment | create/delete reaction | save/unsave | report story | cron job updates
 * 
 * 2. COMMENTS:
 *    - GET /api/v1/comments (180s = 3min)
 *    - GET /api/v1/comments/:id (300s = 5min)
 *    - CLEAR ON: create, update, delete comment/reply | create/delete comment reaction
 * 
 * 3. USERS:
 *    - GET /api/v1/users/me (300s = 5min)
 *    - GET /api/v1/users/:id (600s = 10min)
 *    - CLEAR ON: update user | change password | ban/unban user | follow/unfollow | earn points (share, comment, story rating)
 * 
 * 4. NOTIFICATIONS:
 *    - GET /api/v1/notifications (120s = 2min)
 *    - CLEAR ON: create, update, mark as read notification
 * 
 * 5. POINTS & GAMIFICATION:
 *    - GET /api/v1/points/stats (60s = 1min) - Real-time feel
 *    - GET /api/v1/points/stats/:userId (120s = 2min)
 *    - CLEAR ON: earn points (share, comment, story rating via cron)
 * 
 * 6. FOLLOWERS:
 *    - GET /api/v1/followers/my-followers (120s = 2min)
 *    - GET /api/v1/followers/my-following (120s = 2min)
 *    - GET /api/v1/followers/:id/followers (180s = 3min)
 *    - GET /api/v1/followers/:id/following (180s = 3min)
 *    - CLEAR ON: follow/unfollow
 * 
 * 7. SUBSCRIPTIONS:
 *    - GET /api/v1/subscriptions/my-subscription (180s = 3min)
 *    - GET /api/v1/subscriptions (300s = 5min)
 *    - GET /api/v1/subscriptions/:id (300s = 5min)
 *    - CLEAR ON: purchase, cancel, change-plan, create, update, delete, webhook events (checkout.session.completed, customer.subscription.deleted, invoice.payment_succeeded, invoice.payment_failed)
 * 
 * CACHE INVALIDATION RULES:
 * - Story mutations clear all story caches using wildcard pattern
 * - Comment mutations clear both comments and stories caches (+ user/points cache when earning points)
 * - Reaction mutations clear stories + reactions + user caches (affects user.totalLikesGiven stats)
 * - Report mutations clear both report cache and stories caches
 * - Save/Unsave operations clear stories caches (affects isSaved field in response)
 * - Follow/Unfollow clear followers + user profile caches (affects follower counts)
 * - Points earning (share, comment >50 chars, story rating) clear user + points caches for real-time updates
 * - Subscription mutations (purchase, cancel, change-plan) clear subscription + user caches (affects user.subscriptionPlan, isSubscribed)
 * - Webhook events (Stripe) automatically clear subscription + user caches for real-time subscription status updates
 * - Cron jobs (premium story updates) clear stories + users + points caches after batch updates
 * 
 * WHY THIS STRATEGY:
 * - Single story API returns comments, reactions, saves data
 * - When any of these change, story cache must be cleared to show updated data
 * - Comments API returns replies and reactions
 * - When replies or reactions change, comment cache must be cleared
 * - User profile shows points, level, badges, followers count, subscriptionPlan, totalLikesGiven
 * - When points earned, follow status changes, subscription changes, or reactions given, user cache must be cleared for real-time feel
 * - Wildcard patterns ensure all related caches are properly invalidated
 * - Short TTL (60-120s) for frequently changing data (points, followers)
 * - Medium TTL (180-300s) for moderately changing data (comments, user profiles, subscriptions)
 * - Longer TTL (600s) for rarely changing data (single story view, single user profile)
 */

/**
 * Cache middleware for GET requests
 * @param duration - Cache duration in seconds (default: 300 = 5 minutes)
 */
export const cacheMiddleware = (duration: number = 300) => {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        // Only cache GET requests
        if (req.method !== "GET") {
            return next();
        }

        // Generate cache key from URL and query params
        const cacheKey = `cache:${req.originalUrl || req.url}`;

        try {
            // Check if data exists in cache
            const cachedData = await CacheService.get(cacheKey);

            if (cachedData) {
                logger.debug(`Cache HIT for key: ${cacheKey}`);
                res.status(200).json(cachedData);
                return;
            }

            logger.debug(`Cache MISS for key: ${cacheKey}`);

            // Store original json method
            const originalJson = res.json.bind(res);

            // Override json method to cache the response
            res.json = function (body: any) {
                // Cache the response
                CacheService.set(cacheKey, body, duration).catch((error) => {
                    logger.error(`Failed to cache response for ${cacheKey}:`, error);
                });

                // Call original json method
                return originalJson(body);
            };

            next();
        } catch (error) {
            logger.error(`Cache middleware error for ${cacheKey}:`, error);
            // Continue without caching on error
            next();
        }
    };
};

/**
 * Clear cache for specific pattern
 */
export const clearCache = (pattern: string) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            await CacheService.deletePattern(pattern);
            logger.info(`Cache cleared for pattern: ${pattern}`);
        } catch (error) {
            logger.error(`Failed to clear cache for pattern ${pattern}:`, error);
        }
        next();
    };
};

/**
 * Clear cache after mutation (POST, PUT, PATCH, DELETE)
 */
export const clearCacheAfterMutation = (patterns: string[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        // Store original json method
        const originalJson = res.json.bind(res);

        // Override json method to clear cache after response
        res.json = function (body: any) {
            // Clear cache patterns after successful mutation
            if (res.statusCode >= 200 && res.statusCode < 300) {
                patterns.forEach(async (pattern) => {
                    try {
                        await CacheService.deletePattern(pattern);
                        logger.info(`Cache cleared for pattern: ${pattern}`);
                    } catch (error) {
                        logger.error(`Failed to clear cache for pattern ${pattern}:`, error);
                    }
                });
            }

            // Call original json method
            return originalJson(body);
        };

        next();
    };
};
