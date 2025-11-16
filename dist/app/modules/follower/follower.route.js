"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FollowerRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middleware/auth"));
const client_1 = require("@prisma/client");
const follower_controller_1 = require("./follower.controller");
const validateRequest_1 = __importDefault(require("../../middleware/validateRequest"));
const follower_validation_1 = require("./follower.validation");
const router = express_1.default.Router();
// Follow/Unfollow a user
router.post("/follow", (0, auth_1.default)(client_1.Role.USER, client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), (0, validateRequest_1.default)(follower_validation_1.FollowerValidations.followUserSchema), follower_controller_1.FollowerControllers.followUser);
router.post("/unfollow", (0, auth_1.default)(client_1.Role.USER, client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), (0, validateRequest_1.default)(follower_validation_1.FollowerValidations.followUserSchema), follower_controller_1.FollowerControllers.unfollowUser);
// Get my followers and following
router.get("/my-followers", (0, auth_1.default)(client_1.Role.USER, client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), follower_controller_1.FollowerControllers.getMyFollowers);
router.get("/my-following", (0, auth_1.default)(client_1.Role.USER, client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), follower_controller_1.FollowerControllers.getMyFollowing);
// Get specific user's followers and following
router.get("/:id/followers", follower_controller_1.FollowerControllers.getUserFollowers);
router.get("/:id/following", follower_controller_1.FollowerControllers.getUserFollowing);
exports.FollowerRoutes = router;
