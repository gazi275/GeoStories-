"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PointsRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middleware/auth"));
const client_1 = require("@prisma/client");
const points_controller_1 = require("./points.controller");
const cache_1 = require("../../middleware/cache");
const router = express_1.default.Router();
// Share endpoint - earn points
router.post("/share", (0, auth_1.default)(client_1.Role.USER, client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/points*"]), points_controller_1.PointsControllers.handleShare);
// Get own stats
router.get("/stats", (0, auth_1.default)(client_1.Role.USER, client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), points_controller_1.PointsControllers.getUserStats);
// Get public user stats
router.get("/stats/:userId", points_controller_1.PointsControllers.getPublicUserStats);
exports.PointsRoutes = router;
