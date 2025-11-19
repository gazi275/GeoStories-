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
  clearCacheAfterMutation(["cache:*/api/v1/stories*", "cache:*/api/v1/reactions*"]),
  ReactionControllers.reactToStory
);

router.delete(
  "/story",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  checkBanned,
  clearCacheAfterMutation(["cache:*/api/v1/stories*", "cache:*/api/v1/reactions*"]),
  ReactionControllers.removeStoryReaction
);

// Comment reactions
router.post(
  "/comment",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  checkBanned,
  clearCacheAfterMutation(["cache:*/api/v1/comments*", "cache:*/api/v1/reactions*"]),
  ReactionControllers.reactToComment
);

router.delete(
  "/comment",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  checkBanned,
  clearCacheAfterMutation(["cache:*/api/v1/comments*", "cache:*/api/v1/reactions*"]),
  ReactionControllers.removeCommentReaction
);

// Reply reactions
router.post(
  "/reply",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  checkBanned,
  clearCacheAfterMutation(["cache:*/api/v1/comments*", "cache:*/api/v1/reactions*"]),
  ReactionControllers.reactToReply
);

router.delete(
  "/reply",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  checkBanned,
  clearCacheAfterMutation(["cache:*/api/v1/comments*", "cache:*/api/v1/reactions*"]),
  ReactionControllers.removeReplyReaction
);

export const ReactionRoutes = router;
