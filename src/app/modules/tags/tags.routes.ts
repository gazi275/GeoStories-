import express from "express";
import auth from "../../middleware/auth";
import { Role } from "@prisma/client";
import { TagControllers } from "./tags.controller";
import validateRequest from "../../middleware/validateRequest";
import { TagValidations } from "./tags.validation";
import { cacheMiddleware, clearCacheAfterMutation } from "../../middleware/cache";

const router = express.Router();

// Get popular tags (public)
router.get("/popular", cacheMiddleware(600), TagControllers.getPopularTags);

// Get all tags (public)
router.get("/", cacheMiddleware(300), TagControllers.getAllTags);

// Get single tag (public)
router.get("/:id", cacheMiddleware(300), TagControllers.getSingleTag);

// Create tag (Admin/Super Admin only)
router.post(
  "/",
  auth(),
  clearCacheAfterMutation(["cache:*/api/v1/tags*"]),
  TagControllers.createTag
);

// Create multiple tags (Admin/Super Admin only)
router.post(
  "/bulk",
  auth(),
  clearCacheAfterMutation(["cache:*/api/v1/tags*"]),
  TagControllers.createMultipleTags
);

// Update tag (Admin/Super Admin only)
router.patch(
  "/:id",
  auth(),
  clearCacheAfterMutation(["cache:*/api/v1/tags*"]),
  TagControllers.updateTag
);

// Delete tag (Admin/Super Admin only)
router.delete(
  "/:id",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation(["cache:*/api/v1/tags*"]),
  TagControllers.deleteTag
);

export const TagRoutes = router;
