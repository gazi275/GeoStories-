import express from "express";
import auth, { optionalAuth } from "../../middleware/auth";
import { Role } from "@prisma/client";
import { StoryControllers } from "./story.controller";
import {  cacheMiddleware, clearCacheAfterMutation } from "../../middleware/cache";
import { fileUploader } from "../../helper/uploadFile";
import { parseBodyMiddleware } from "../../middleware/parseBodyData";
import { checkBanned } from "../../middleware/checkBanned";
const router = express.Router();

// Public routemnnnmnmms - with optional auth (can be accessed with or without login)
router.get("/", optionalAuth(), cacheMiddleware(300), StoryControllers.getAllStorys);
router.get("/user/:userId", cacheMiddleware(300), StoryControllers.getUserStories);
router.get("/:id", optionalAuth(), cacheMiddleware(600), StoryControllers.getSingleStory); // 10 minutes for single story
router.post("/", optionalAuth(), checkBanned, clearCacheAfterMutation(["cache:*/api/v1/stories*"]),
fileUploader.uploadStoryImage,parseBodyMiddleware,
 StoryControllers.createStory);

// Authenticated user routes
router.get("/my/stories", auth(Role.USER), cacheMiddleware(180), StoryControllers.getMyStories); // 3 minutes
router.post("/save", auth(Role.USER), clearCacheAfterMutation(["cache:*/api/v1/stories/*", "cache:*/api/v1/stories/my/saved*"]), StoryControllers.saveStory);
router.post("/unsave", auth(Role.USER), clearCacheAfterMutation(["cache:*/api/v1/stories/*", "cache:*/api/v1/stories/my/saved*"]), StoryControllers.unsaveStory);
router.get(
  "/my/saved",
  auth(Role.USER),
  cacheMiddleware(180), // 3 minutes
  StoryControllers.getSavedStories
);

// User can update their own story
router.patch(
  "/my/:id",
  auth(Role.USER),
  fileUploader.uploadStoryImage,
  parseBodyMiddleware,
  clearCacheAfterMutation(["cache:*/api/v1/stories*"]),
  StoryControllers.updateStory
);

// Rating routes
router.post(
  "/rate",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  checkBanned,
  clearCacheAfterMutation(["cache:*/api/v1/stories*"]),
  StoryControllers.rateStory
);
router.get(
  "/:id/rating/stats",
  optionalAuth(),
  cacheMiddleware(60), // 1 minute cache for rating stats
  StoryControllers.getStoryRatingStats
);
router.get(
  "/:id/rating/user",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  StoryControllers.getUserStoryRating
);

// Admin only routes
router.get(
  "/status/:status",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  cacheMiddleware(180), // 3 minutes cache
  StoryControllers.getStoriesByStatus
);
router.patch(
  "/:id/status",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation(["cache:*/api/v1/stories*"]),
  StoryControllers.updateStoryStatus
);
// Admin can update any story

router.delete(
  "/:id",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation(["cache:*/api/v1/stories*"]),
  StoryControllers.deleteStory
);

router.patch("/adminUpdate/:id",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  fileUploader.uploadStoryImage,
  parseBodyMiddleware,
  clearCacheAfterMutation(["cache:*/api/v1/stories*"]),
  StoryControllers.adminUpdateStory
);


export const StoryRoutes = router;
