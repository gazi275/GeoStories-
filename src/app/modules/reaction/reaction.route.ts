import express from "express";
import auth from "../../middleware/auth";
import { Role } from "@prisma/client";
import { ReactionControllers } from "./reaction.controller";

const router = express.Router();

// Story reactions
router.post(
  "/story",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  ReactionControllers.reactToStory
);

router.delete(
  "/story",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  ReactionControllers.removeStoryReaction
);

// Comment reactions
router.post(
  "/comment",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  ReactionControllers.reactToComment
);

router.delete(
  "/comment",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  ReactionControllers.removeCommentReaction
);

// Reply reactions
router.post(
  "/reply",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  ReactionControllers.reactToReply
);

router.delete(
  "/reply",
  auth(Role.USER, Role.ADMIN, Role.SUPER_ADMIN),
  ReactionControllers.removeReplyReaction
);

export const ReactionRoutes = router;
