import express from "express";
import auth from "../../middleware/auth";
import { Role } from "@prisma/client";
import { FollowerControllers } from "./follower.controller";
import validateRequest from "../../middleware/validateRequest";
import { FollowerValidations } from "./follower.validation";
import { cacheMiddleware, clearCacheAfterMutation } from "../../middleware/cache";

const router = express.Router();

// Follow/Unfollow a user
router.post(
  "/follow",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation([
    "cache:*/api/v1/followers/*",
    "cache:*/api/v1/users/me*",
    "cache:*/api/v1/users/*"
  ]),
  FollowerControllers.followUser
);

router.post(
  "/unfollow",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation([
    "cache:*/api/v1/followers/*",
    "cache:*/api/v1/users/me*",
    "cache:*/api/v1/users/*"
  ]),
  FollowerControllers.unfollowUser
);

// Get my followers and following
router.get(
  "/my-followers",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  cacheMiddleware(120), // 2 minutes cache
  FollowerControllers.getMyFollowers
);

router.get(
  "/my-following",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  cacheMiddleware(120), // 2 minutes cache
  FollowerControllers.getMyFollowing
);

// Get specific user's followers and following
router.get("/:id/followers", cacheMiddleware(180), FollowerControllers.getUserFollowers); // 3 minutes cache
router.get("/:id/following", cacheMiddleware(180), FollowerControllers.getUserFollowing); // 3 minutes cache

export const FollowerRoutes = router;
