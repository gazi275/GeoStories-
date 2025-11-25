import express from "express";
import auth from "../../middleware/auth";
import { Role } from "@prisma/client";
import { AnalyticsControllers } from "./analytics.controller";
import { cacheMiddleware } from "../../middleware/cache";

const router = express.Router();

// Admin only - Dashboard analytics
router.get(
  "/dashboard",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  cacheMiddleware(60), // Cache for 1 minute
  AnalyticsControllers.getDashboardAnalytics
);

export const AnalyticsRoutes = router;
