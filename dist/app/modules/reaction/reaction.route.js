"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReactionRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middleware/auth"));
const client_1 = require("@prisma/client");
const reaction_controller_1 = require("./reaction.controller");
const cache_1 = require("../../middleware/cache");
const checkBanned_1 = require("../../middleware/checkBanned");
const router = express_1.default.Router();
// Story reactions
router.post("/story", (0, auth_1.default)(client_1.Role.USER, client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), checkBanned_1.checkBanned, (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/stories*", "cache:*/api/v1/reactions*"]), reaction_controller_1.ReactionControllers.reactToStory);
router.delete("/story", (0, auth_1.default)(client_1.Role.USER, client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), checkBanned_1.checkBanned, (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/stories*", "cache:*/api/v1/reactions*"]), reaction_controller_1.ReactionControllers.removeStoryReaction);
// Comment reactions
router.post("/comment", (0, auth_1.default)(client_1.Role.USER, client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), checkBanned_1.checkBanned, (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/comments*", "cache:*/api/v1/reactions*"]), reaction_controller_1.ReactionControllers.reactToComment);
router.delete("/comment", (0, auth_1.default)(client_1.Role.USER, client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), checkBanned_1.checkBanned, (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/comments*", "cache:*/api/v1/reactions*"]), reaction_controller_1.ReactionControllers.removeCommentReaction);
// Reply reactions
router.post("/reply", (0, auth_1.default)(client_1.Role.USER, client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), checkBanned_1.checkBanned, (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/comments*", "cache:*/api/v1/reactions*"]), reaction_controller_1.ReactionControllers.reactToReply);
router.delete("/reply", (0, auth_1.default)(client_1.Role.USER, client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), checkBanned_1.checkBanned, (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/comments*", "cache:*/api/v1/reactions*"]), reaction_controller_1.ReactionControllers.removeReplyReaction);
exports.ReactionRoutes = router;
