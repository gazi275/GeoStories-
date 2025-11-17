import express from "express";
import auth, { optionalAuth } from "../../middleware/auth";
import { Role } from "@prisma/client";
import { StoryControllers } from "./story.controller";
import { cacheMiddleware, clearCacheAfterMutation } from "../../middleware/cache";
import { fileUploader } from "../../helper/uploadFile";
import { parseBodyMiddleware } from "../../middleware/parseBodyData";

const router = express.Router();

// Public routes - with optional auth (can be accessed with or without login)
router.get("/", optionalAuth(), cacheMiddleware(300), StoryControllers.getAllStorys);
router.get("/:id", optionalAuth(), cacheMiddleware(600), StoryControllers.getSingleStory); // 10 minutes for single story
router.post("/", optionalAuth(), clearCacheAfterMutation(["cache:*/api/v1/stories*"]),
fileUploader.uploadStoryImage,parseBodyMiddleware,
 StoryControllers.createStory);

// Authenticated user routes
router.get("/my/stories", auth(Role.USER), cacheMiddleware(180), StoryControllers.getMyStories); // 3 minutes
router.post("/save", auth(Role.USER), clearCacheAfterMutation(["cache:*/api/v1/stories/my/saved*"]), StoryControllers.saveStory);
router.post("/unsave", auth(Role.USER), clearCacheAfterMutation(["cache:*/api/v1/stories/my/saved*"]), StoryControllers.unsaveStory);
router.get(
  "/my/saved",
  auth(Role.USER),
  cacheMiddleware(180), // 3 minutes
  StoryControllers.getSavedStories
);

// Admin only routes
router.post(
  "/:id/approve",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation(["cache:*/api/v1/stories*"]),
  StoryControllers.approveStory
);
router.post(
  "/:id/reject",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation(["cache:*/api/v1/stories*"]),
  StoryControllers.rejectStory
);
router.post(
  "/:id/publish",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation(["cache:*/api/v1/stories*"]),
  StoryControllers.publishStory
);
router.post(
  "/:id/unpublish",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation(["cache:*/api/v1/stories*"]),
  StoryControllers.unpublishStory
);
router.patch(
  "/:id",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  fileUploader.uploadStoryImage,
  parseBodyMiddleware,
  clearCacheAfterMutation(["cache:*/api/v1/stories*"]),
  StoryControllers.updateStory
);
router.delete(
  "/:id",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation(["cache:*/api/v1/stories*"]),
  StoryControllers.deleteStory
);

export const StoryRoutes = router;
