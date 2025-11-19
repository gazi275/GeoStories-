import express from "express";
import auth from "../../middleware/auth";
import { Role } from "@prisma/client";
import { PointsControllers } from "./points.controller";
import { clearCacheAfterMutation } from "../../middleware/cache";

const router = express.Router();

// Share endpoint - earn points
router.post(
  "/share",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation(["cache:*/api/v1/points*"]),
  PointsControllers.handleShare
);

// Get own stats
router.get(
  "/stats",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  PointsControllers.getUserStats
);

// Get public user stats
router.get(
  "/stats/:userId",
  PointsControllers.getPublicUserStats
);

export const PointsRoutes = router;
