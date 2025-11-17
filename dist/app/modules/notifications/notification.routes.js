"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsRouters = void 0;
const express_1 = __importDefault(require("express"));
const notification_controller_1 = require("./notification.controller");
const notification_validation_1 = require("./notification.validation");
const validateRequest_1 = __importDefault(require("../../middleware/validateRequest"));
const auth_1 = __importDefault(require("../../middleware/auth"));
const cache_1 = require("../../middleware/cache");
const router = express_1.default.Router();
router.post("/send-notification/:userId", (0, validateRequest_1.default)(notification_validation_1.NotificationValidation.cerateNotification), (0, auth_1.default)(), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/notifications*"]), notification_controller_1.notificationController.sendNotification);
router.post("/send-notification", (0, validateRequest_1.default)(notification_validation_1.NotificationValidation.cerateNotification), (0, auth_1.default)(), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/notifications*"]), notification_controller_1.notificationController.sendNotifications);
router.get('/', (0, auth_1.default)(), (0, cache_1.cacheMiddleware)(60), notification_controller_1.notificationController.getNotifications); // 1 minute cache (frequently updated)
router.get('/unread-count', (0, auth_1.default)(), (0, cache_1.cacheMiddleware)(30), notification_controller_1.notificationController.getUnreadCount); // 30 seconds cache
router.get('/:notificationId', (0, auth_1.default)(), (0, cache_1.cacheMiddleware)(120), // 2 minutes cache
notification_controller_1.notificationController.getSingleNotificationById);
router.patch('/:id/read', (0, auth_1.default)(), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/notifications*"]), notification_controller_1.notificationController.markAsRead);
router.patch('/read-all', (0, auth_1.default)(), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/notifications*"]), notification_controller_1.notificationController.markAllAsRead);
exports.NotificationsRouters = router;
