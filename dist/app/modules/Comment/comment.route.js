"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middleware/auth"));
const client_1 = require("@prisma/client");
const comment_controller_1 = require("./comment.controller");
const cache_1 = require("../../middleware/cache");
const router = express_1.default.Router();
router.post('/', (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/comments*"]), comment_controller_1.CommentControllers.createComment);
router.post('/reply', (0, auth_1.default)(client_1.Role.USER, client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/comments*"]), comment_controller_1.CommentControllers.createReply);
router.get('/', (0, cache_1.cacheMiddleware)(180), comment_controller_1.CommentControllers.getAllComments); // 3 minutes cache
router.get('/:id', (0, cache_1.cacheMiddleware)(300), comment_controller_1.CommentControllers.getSingleComment); // 5 minutes cache
router.patch('/:id', (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/comments*"]), comment_controller_1.CommentControllers.updateComment);
router.delete('/:id', (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/comments*"]), comment_controller_1.CommentControllers.deleteComment);
router.delete('/reply/:id', (0, auth_1.default)(client_1.Role.USER, client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/comments*"]), comment_controller_1.CommentControllers.deleteReply);
exports.CommentRoutes = router;
