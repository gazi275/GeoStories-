import express from "express";
import auth from "../../middleware/auth";
import { Role } from "@prisma/client";
import { ReactionControllers } from "./reaction.controller";
import { clearCacheAfterMutation } from "../../middleware/cache";
import { checkBanned } from "../../middleware/checkBanned";


const router = express.Router();

// Story reactions
router.post(
  "/story",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  checkBanned,
  clearCacheAfterMutation([
    "cache:*/api/v1/stories*",
    "cache:*/api/v1/reactions*",
    "cache:*/api/v1/users/me*",
    "cache:*/api/v1/users/*"
  ]),
  ReactionControllers.reactToStory
);

router.delete(
  "/story",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  checkBanned,
  clearCacheAfterMutation([
    "cache:*/api/v1/stories*",
    "cache:*/api/v1/reactions*",
    "cache:*/api/v1/users/me*",
    "cache:*/api/v1/users/*"
  ]),
  ReactionControllers.removeStoryReaction
);

// Toggle comment/reply reactions (single endpoint for both react and unreact)
router.post(
  "/toggle",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  checkBanned,

  clearCacheAfterMutation([
    "cache:*/api/v1/comments*", 
    "cache:*/api/v1/stories*", 
    "cache:*/api/v1/reactions*"
  ]),
  ReactionControllers.toggleCommentReaction
);

export const ReactionRoutes = router;
