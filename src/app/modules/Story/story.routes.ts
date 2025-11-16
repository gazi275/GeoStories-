import express from "express";
import auth from "../../middleware/auth";
import { Role } from "@prisma/client";
import { StoryControllers } from "./Story.controller";

const router = express.Router();

// Public routes
router.get("/", StoryControllers.getAllStorys);
router.get("/:id", StoryControllers.getSingleStory);
router.post("/", StoryControllers.createStory);

// Authenticated user routes
router.get("/my/stories", auth(Role.USER), StoryControllers.getMyStories);
router.post("/save", auth(Role.USER), StoryControllers.saveStory);
router.post("/unsave", auth(Role.USER), StoryControllers.unsaveStory);
router.get(
  "/my/saved",
  auth(Role.USER),
  StoryControllers.getSavedStories
);

// Admin only routes
router.post(
  "/:id/approve",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  StoryControllers.approveStory
);
router.post(
  "/:id/reject",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  StoryControllers.rejectStory
);
router.post(
  "/:id/publish",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  StoryControllers.publishStory
);
router.post(
  "/:id/unpublish",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  StoryControllers.unpublishStory
);
router.patch(
  "/:id",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  StoryControllers.updateStory
);
router.delete(
  "/:id",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  StoryControllers.deleteStory
);

export const StoryRoutes = router;
