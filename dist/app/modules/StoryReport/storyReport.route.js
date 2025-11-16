"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StoryReportRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middleware/auth"));
const client_1 = require("@prisma/client");
const storyReport_controller_1 = require("./storyReport.controller");
const router = express_1.default.Router();
router.post('/', (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), storyReport_controller_1.StoryReportControllers.createStoryReport);
router.get('/', storyReport_controller_1.StoryReportControllers.getAllStoryReports);
router.get('/:id', storyReport_controller_1.StoryReportControllers.getSingleStoryReport);
router.patch('/:id', (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), storyReport_controller_1.StoryReportControllers.updateStoryReport);
router.delete('/:id', (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), storyReport_controller_1.StoryReportControllers.deleteStoryReport);
exports.StoryReportRoutes = router;
