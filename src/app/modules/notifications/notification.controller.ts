import { Request, Response } from "express";
// import catchAsync from "../../utils/catchAsync";
// import sendResponse from "../../utils/sendResponse";
import { notificationServices } from "./notification.service";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../middleware/sendResponse";

const sendNotification = catchAsync(async (req: Request, res: Response) => {
  const receiverId = req.params.id;
  const payload = req.body;
  const senderId = req.user.id;
  const notification = await notificationServices.sendSingleNotification(
    senderId,
    receiverId,
    payload
  );
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "notification sent successfully",
    data: notification,
  });
});

const sendNotifications = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const notifications = await notificationServices.sendNotifications(
    userId,
    req
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "notifications sent successfully",
    data: notifications,
  });
});

const getNotifications = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.user;

  const notifications = await notificationServices.getNotificationsFromDB(id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Notifications retrieved successfully",
    data: notifications,
  });
});

const getSingleNotificationById = catchAsync(
  async (req: Request, res: Response) => {
    const notificationId = req.params.notificationId;
    const notification = await notificationServices.isReadNotificationFromDB(
      notificationId
    );

    sendResponse(res, {
      success: true,
      statusCode: 200,
      message: "Notification retrieved successfully",
      data: notification,
    });
  }
);

const markAsRead = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.user.id;
  
  const notification = await notificationServices.markNotificationAsRead(id, userId);

  sendResponse(res, {
    success: true,
    statusCode: 200,
    message: "Notification marked as read",
    data: notification,
  });
});

const markAllAsRead = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  
  const result = await notificationServices.markAllNotificationsAsRead(userId);

  sendResponse(res, {
    success: true,
    statusCode: 200,
    message: result.message,
    data: null,
  });
});

const getUnreadCount = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  
  const result = await notificationServices.getUnreadCount(userId);

  sendResponse(res, {
    success: true,
    statusCode: 200,
    message: "Unread count retrieved successfully",
    data: result,
  });
});

export const notificationController = {
  sendNotification,
  sendNotifications,
  getNotifications,
  getSingleNotificationById,
  markAsRead,
  markAllAsRead,
  getUnreadCount,
};
