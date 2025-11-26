import express from "express";
import auth from "../../middleware/auth";
import { Role } from "@prisma/client";
import { SubscriptionControllers } from "./subscription.controller";
import validateRequest from "../../middleware/validateRequest";
import { SubscriptionValidation } from "./subscription.validation";
import { cacheMiddleware, clearCacheAfterMutation } from "../../middleware/cache";

const router = express.Router();

// Admin only routes
router.post(
  "/",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  validateRequest(SubscriptionValidation.createSubscriptionSchema),
  clearCacheAfterMutation(["cache:*/api/v1/subscriptions*"]),
  SubscriptionControllers.createSubscription
);

router.get(
  "/",
  cacheMiddleware(300), // 5 minutes cache
  SubscriptionControllers.getAllSubscriptions
);

router.get(
  "/:id",
  cacheMiddleware(300), // 5 minutes cache
  SubscriptionControllers.getSingleSubscription
);

router.patch(
  "/:id",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  validateRequest(SubscriptionValidation.updateSubscriptionSchema),
  clearCacheAfterMutation(["cache:*/api/v1/subscriptions*"]),
  SubscriptionControllers.updateSubscription
);

router.delete(
  "/:id",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation(["cache:*/api/v1/subscriptions*"]),
  SubscriptionControllers.deleteSubscription
);

export const SubscriptionRoutes = router;
