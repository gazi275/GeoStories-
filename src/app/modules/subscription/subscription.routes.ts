import express from "express";
import auth from "../../middleware/auth";
import { Role } from "@prisma/client";
import { SubscriptionControllers } from "./subscription.controller";
import validateRequest from "../../middleware/validateRequest";
import { SubscriptionValidation } from "./subscription.validation";
import { cacheMiddleware, clearCacheAfterMutation } from "../../middleware/cache";

const router = express.Router();

// Admin only routes
router.get(
  "/subscribed-users",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  cacheMiddleware(180), // 3 minutes cache
  SubscriptionControllers.getAllSubscribedUsers
);

router.post(
  "/",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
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
  clearCacheAfterMutation(["cache:*/api/v1/subscriptions*"]),
  SubscriptionControllers.updateSubscription
);

router.delete(
  "/:id",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation(["cache:*/api/v1/subscriptions*"]),
  SubscriptionControllers.deleteSubscription
);

// User subscription routes
router.post(
  "/purchase",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation([
    "cache:*/api/v1/subscriptions/my-subscription",
    "cache:*/api/v1/users/me*",
    "cache:*/api/v1/users/*"
  ]),
  SubscriptionControllers.purchaseSubscription
);

// Create Checkout Session (recommended flow)
router.post(
  "/checkout-session",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation([
    "cache:*/api/v1/subscriptions/my-subscription",
    "cache:*/api/v1/users/me*",
    "cache:*/api/v1/users/*"
  ]),
  SubscriptionControllers.createCheckoutSession
);

router.get(
  "/my-subscription",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  cacheMiddleware(180), // 3 minutes cache
  SubscriptionControllers.getMySubscription
);

router.post(
  "/cancel",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation([
    "cache:*/api/v1/subscriptions/my-subscription",
    "cache:*/api/v1/users/me*",
    "cache:*/api/v1/users/*"
  ]),
  SubscriptionControllers.cancelMySubscription
);

router.post(
  "/change-plan",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation([
    "cache:*/api/v1/subscriptions/my-subscription",
    "cache:*/api/v1/users/me*",
    "cache:*/api/v1/users/*"
  ]),
  SubscriptionControllers.changeSubscriptionPlan
);

export const SubscriptionRoutes = router;
