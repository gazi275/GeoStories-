import express from 'express';
import { notificationController } from './notification.controller';

import { NotificationValidation } from "./notification.validation";
import validateRequest from '../../middleware/validateRequest';
import auth from '../../middleware/auth';
import { cacheMiddleware, clearCacheAfterMutation } from '../../middleware/cache';

const router = express.Router();

router.post(
  "/send-notification/:userId",
  validateRequest(NotificationValidation.cerateNotification),
  auth(),
  clearCacheAfterMutation(["cache:*/api/v1/notifications*"]),
  notificationController.sendNotification
);

router.post(
  "/send-notification",
  validateRequest(NotificationValidation.cerateNotification),
  auth(),
  clearCacheAfterMutation(["cache:*/api/v1/notifications*"]),
  notificationController.sendNotifications
);

router.get('/', auth(), cacheMiddleware(60), notificationController.getNotifications); // 1 minute cache (frequently updated)
router.get('/unread-count', auth(), cacheMiddleware(30), notificationController.getUnreadCount); // 30 seconds cache
router.get(
  '/:notificationId',
  auth(),
  cacheMiddleware(120), // 2 minutes cache
  notificationController.getSingleNotificationById,
);
router.patch('/:id/read', auth(), clearCacheAfterMutation(["cache:*/api/v1/notifications*"]), notificationController.markAsRead);
router.patch('/read-all', auth(), clearCacheAfterMutation(["cache:*/api/v1/notifications*"]), notificationController.markAllAsRead);

export const NotificationsRouters = router;
