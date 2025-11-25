"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentReportRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middleware/auth"));
const client_1 = require("@prisma/client");
const commentReport_controller_1 = require("./commentReport.controller");
const validateRequest_1 = __importDefault(require("../../middleware/validateRequest"));
const commentReport_validation_1 = require("./commentReport.validation");
const cache_1 = require("../../middleware/cache");
const router = express_1.default.Router();
// User can report a comment
router.post('/', (0, auth_1.default)(), (0, validateRequest_1.default)(commentReport_validation_1.CommentReportValidations.createCommentReportSchema), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/comment-reports*"]), commentReport_controller_1.CommentReportControllers.createCommentReport);
// Admin can get all reported comments
router.get('/', (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), commentReport_controller_1.CommentReportControllers.getAllCommentReports);
// Admin can get a single comment report
router.get('/:id', (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), commentReport_controller_1.CommentReportControllers.getSingleCommentReport);
// Admin can delete a comment report (without deleting the comment)
router.delete('/report/:id', (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/comment-reports*", "cache:*/api/v1/comments*"]), commentReport_controller_1.CommentReportControllers.deleteCommentReport);
// Admin can delete the reported comment itself
router.delete('/comment/:commentId', (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/comment-reports*", "cache:*/api/v1/comments*", "cache:*/api/v1/stories*"]), commentReport_controller_1.CommentReportControllers.deleteReportedComment);
exports.CommentReportRoutes = router;
