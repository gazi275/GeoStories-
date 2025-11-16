"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StoryRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middleware/auth"));
const client_1 = require("@prisma/client");
const Story_controller_1 = require("./Story.controller");
const router = express_1.default.Router();
// Public routes
router.get("/", Story_controller_1.StoryControllers.getAllStorys);
router.get("/:id", Story_controller_1.StoryControllers.getSingleStory);
router.post("/", Story_controller_1.StoryControllers.createStory);
// Authenticated user routes
router.get("/my/stories", (0, auth_1.default)(client_1.Role.USER), Story_controller_1.StoryControllers.getMyStories);
router.post("/save", (0, auth_1.default)(client_1.Role.USER), Story_controller_1.StoryControllers.saveStory);
router.post("/unsave", (0, auth_1.default)(client_1.Role.USER), Story_controller_1.StoryControllers.unsaveStory);
router.get("/my/saved", (0, auth_1.default)(client_1.Role.USER), Story_controller_1.StoryControllers.getSavedStories);
// Admin only routes
router.post("/:id/approve", (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), Story_controller_1.StoryControllers.approveStory);
router.post("/:id/reject", (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), Story_controller_1.StoryControllers.rejectStory);
router.post("/:id/publish", (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), Story_controller_1.StoryControllers.publishStory);
router.post("/:id/unpublish", (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), Story_controller_1.StoryControllers.unpublishStory);
router.patch("/:id", (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), Story_controller_1.StoryControllers.updateStory);
router.delete("/:id", (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), Story_controller_1.StoryControllers.deleteStory);
exports.StoryRoutes = router;
