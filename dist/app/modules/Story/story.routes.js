"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StoryRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importStar(require("../../middleware/auth"));
const client_1 = require("@prisma/client");
const story_controller_1 = require("./story.controller");
const cache_1 = require("../../middleware/cache");
const uploadFile_1 = require("../../helper/uploadFile");
const parseBodyData_1 = require("../../middleware/parseBodyData");
const checkBanned_1 = require("../../middleware/checkBanned");
const router = express_1.default.Router();
// Public routemnnnmnmms - with optional auth (can be accessed with or without login)
router.get("/", (0, auth_1.optionalAuth)(), (0, cache_1.cacheMiddleware)(300), story_controller_1.StoryControllers.getAllStorys);
router.get("/user/:userId", (0, cache_1.cacheMiddleware)(300), story_controller_1.StoryControllers.getUserStories);
router.get("/:id", (0, auth_1.optionalAuth)(), (0, cache_1.cacheMiddleware)(600), story_controller_1.StoryControllers.getSingleStory); // 10 minutes for single story
router.post("/", (0, auth_1.optionalAuth)(), checkBanned_1.checkBanned, (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/stories*"]), uploadFile_1.fileUploader.uploadStoryImage, parseBodyData_1.parseBodyMiddleware, story_controller_1.StoryControllers.createStory);
// Authenticated user routes
router.get("/my/stories", (0, auth_1.default)(client_1.Role.USER), (0, cache_1.cacheMiddleware)(180), story_controller_1.StoryControllers.getMyStories); // 3 minutes
router.post("/save", (0, auth_1.default)(client_1.Role.USER), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/stories/my/saved*"]), story_controller_1.StoryControllers.saveStory);
router.post("/unsave", (0, auth_1.default)(client_1.Role.USER), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/stories/my/saved*"]), story_controller_1.StoryControllers.unsaveStory);
router.get("/my/saved", (0, auth_1.default)(client_1.Role.USER), (0, cache_1.cacheMiddleware)(180), // 3 minutes
story_controller_1.StoryControllers.getSavedStories);
// User can update their own story
router.patch("/my/:id", (0, auth_1.default)(client_1.Role.USER), uploadFile_1.fileUploader.uploadStoryImage, parseBodyData_1.parseBodyMiddleware, (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/stories*"]), story_controller_1.StoryControllers.updateStory);
// Rating routes
router.post("/rate", (0, auth_1.default)(client_1.Role.USER, client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), checkBanned_1.checkBanned, (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/stories*"]), story_controller_1.StoryControllers.rateStory);
router.get("/:id/rating/stats", (0, auth_1.optionalAuth)(), (0, cache_1.cacheMiddleware)(60), // 1 minute cache for rating stats
story_controller_1.StoryControllers.getStoryRatingStats);
router.get("/:id/rating/user", (0, auth_1.default)(client_1.Role.USER, client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), story_controller_1.StoryControllers.getUserStoryRating);
// Admin only routes
router.get("/status/:status", (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), (0, cache_1.cacheMiddleware)(180), // 3 minutes cache
story_controller_1.StoryControllers.getStoriesByStatus);
router.patch("/:id/status", (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/stories*"]), story_controller_1.StoryControllers.updateStoryStatus);
// Admin can update any story
router.delete("/:id", (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/stories*"]), story_controller_1.StoryControllers.deleteStory);
exports.StoryRoutes = router;
