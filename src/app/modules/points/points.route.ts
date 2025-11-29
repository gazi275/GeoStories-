import express from "express";
import auth from "../../middleware/auth";
import { Role } from "@prisma/client";
import { PointsControllers } from "./points.controller";
import { cacheMiddleware, clearCacheAfterMutation } from "../../middleware/cache";

const router = express.Router();

// Share endpoint - earn points
router.post(
  "/share",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation([
    "cache:*/api/v1/points*",
    "cache:*/api/v1/users/me*",
    "cache:*/api/v1/users/*"
  ]),
  PointsControllers.handleShare
);

// Get own stats
router.get(
  "/stats",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  cacheMiddleware(60), // 1 minute cache for real-time feel
  PointsControllers.getUserStats
);

// Get public user stats
router.get(
  "/stats/:userId",
  cacheMiddleware(120), // 2 minutes cache
  PointsControllers.getPublicUserStats
);

export const PointsRoutes = router;
