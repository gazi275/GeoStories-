import express from "express";
import auth from "../../middleware/auth";
import { Role } from "@prisma/client";
import { FollowerControllers } from "./follower.controller";
import validateRequest from "../../middleware/validateRequest";
import { FollowerValidations } from "./follower.validation";

const router = express.Router();

// Follow/Unfollow a user
router.post(
  "/follow",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  validateRequest(FollowerValidations.followUserSchema),
  FollowerControllers.followUser
);

router.post(
  "/unfollow",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  validateRequest(FollowerValidations.followUserSchema),
  FollowerControllers.unfollowUser
);

// Get my followers and following
router.get(
  "/my-followers",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  FollowerControllers.getMyFollowers
);

router.get(
  "/my-following",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  FollowerControllers.getMyFollowing
);

// Get specific user's followers and following
router.get("/:id/followers", FollowerControllers.getUserFollowers);
router.get("/:id/following", FollowerControllers.getUserFollowing);

export const FollowerRoutes = router;
