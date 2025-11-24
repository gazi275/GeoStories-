import { prisma } from "../../../utils/prisma";
import ApiError from "../../error/ApiErrors";
import admin from "../../helper/firebaseAdmin";
import { sendEmailNotification } from "../../helper/sendEmailNotification";


const sendSingleNotification = async (
  senderId: string,
  receiverId: string,
  payload: any
) => {
  const user = await prisma.user.findUnique({
    where: { id: receiverId },
    select: {
      fcmToken: true,
      isAppNotified: true,
      isPushNotified: true,
      isEmailNotified: true,
      email: true,
      name: true,
    },
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Only create in-app notification if isAppNotified is true
  if (user.isAppNotified) {
    await prisma.notifications.create({
      data: {
        receiverId: receiverId,
        senderId: senderId,
        ...payload,
      },
    });
  }

  // Send email notification if isEmailNotified is true
  if (user.isEmailNotified && user.email) {
    try {
      await sendEmailNotification(
        user.email,
        payload.title,
        `<p>${payload.body}</p>`
      );
    } catch (error) {
      console.error("Failed to send email notification:", error);
    }
  }

  // Send push notification if isPushNotified is true and user has FCM token
  if (user.isPushNotified && user.fcmToken) {
    const message = {
      notification: {
        title: payload.title,
        body: payload.body,
      },
      token: user.fcmToken,
    };

    try {
      const response = await admin.messaging().send(message);
      return response;
    } catch (error: any) {
      if (error.code === "messaging/invalid-registration-token") {
        throw new ApiError(400, "Invalid FCM registration token");
      } else if (error.code === "messaging/registration-token-not-registered") {
        throw new ApiError(404, "FCM token is no longer registered");
      } else {
        throw new ApiError(500, "Failed to send notification");
      }
    }
  }

  return { message: "Notification sent based on user preferences" };
};

// Send notifications to all users with valid FCM tokens
const sendNotifications = async (senderId: string, req: any) => {
  const users = await prisma.user.findMany({
    where: {
      fcmToken: {},
    },
    select: {
      id: true,
      fcmToken: true,
    },
  });

  const notificationData = users.map((user: any) => ({
    senderId: senderId,
    receiverId: user.id,
    title: req.body.title,
    body: req.body.body,
  }));

  // Save notifications only if there is data
  if (notificationData.length > 0) {
    await prisma.notifications.createMany({
      data: notificationData,
    });
  }

  const fcmTokens = users.map((user) => user.fcmToken);

  const message = {
    notification: {
      title: req.body.title,
      body: req.body.body,
    },
    tokens: fcmTokens,
  };

  const response = await admin.messaging().sendEachForMulticast(message as any);

  // Find indices of successful responses
  const successIndices = response.responses
    .map((res: admin.messaging.SendResponse, idx: number) =>
      res.success ? idx : null
    )
    .filter((idx: number | null): idx is number => idx !== null);

  // Collect failed tokens
  const failedTokens = response.responses
    .map((res: any, idx: any) => (!res.success ? fcmTokens[idx] : null))
    .filter((token: any) => token !== null);

  return {
    successCount: response.successCount,
    failureCount: response.failureCount,
    failedTokens,
    successIndices,
  };
};

const getNotificationsFromDB = async (id: string) => {
  // Check if user has in-app notifications enabled
  const user = await prisma.user.findUnique({
    where: { id },
    select: { isAppNotified: true },
  });

  // If in-app notifications are disabled, return empty array
  if (!user?.isAppNotified) {
    return [];
  }

  const notifications = await prisma.notifications.findMany({
    where: {
      receiverId: id,
    },
    orderBy: { createdAt: "desc" },
  });

  return notifications;
};

const isReadNotificationFromDB = async (id: string) => {
  const notifications = await prisma.notifications.findUnique({
    where: {
      id: id,
      read: false,
    },
  });

  if (!notifications) {
    throw new ApiError(404, "No unread notifications found for the user");
  }

  await prisma.notifications.update({
    where: { id: id },
    data: { read: true },
  });

  return notifications;
};

const markNotificationAsRead = async (notificationId: string, userId: string) => {
  const notification = await prisma.notifications.findUnique({
    where: { id: notificationId },
  });

  if (!notification) {
    throw new ApiError(404, "Notification not found");
  }

  if (notification.receiverId !== userId) {
    throw new ApiError(403, "You are not authorized to update this notification");
  }

  const updatedNotification = await prisma.notifications.update({
    where: { id: notificationId },
    data: { read: true },
  });

  return updatedNotification;
};

const markAllNotificationsAsRead = async (userId: string) => {
  await prisma.notifications.updateMany({
    where: {
      receiverId: userId,
      read: false,
    },
    data: { read: true },
  });

  return { message: "All notifications marked as read" };
};

const getUnreadCount = async (userId: string) => {
  const count = await prisma.notifications.count({
    where: {
      receiverId: userId,
      read: false,
    },
  });

  return { unreadCount: count };
};

export const notificationServices = {
  sendSingleNotification,
  sendNotifications,
  getNotificationsFromDB,
  isReadNotificationFromDB,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getUnreadCount,
};
