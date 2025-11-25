"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationServices = void 0;
const prisma_1 = require("../../../utils/prisma");
const ApiErrors_1 = __importDefault(require("../../error/ApiErrors"));
const firebaseAdmin_1 = __importDefault(require("../../helper/firebaseAdmin"));
const sendEmailNotification_1 = require("../../helper/sendEmailNotification");
const sendSingleNotification = (senderId, receiverId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma_1.prisma.user.findUnique({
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
        throw new ApiErrors_1.default(404, "User not found");
    }
    // Only create in-app notification if isAppNotified is true
    if (user.isAppNotified) {
        yield prisma_1.prisma.notifications.create({
            data: Object.assign({ receiverId: receiverId, senderId: senderId }, payload),
        });
    }
    // Send email notification if isEmailNotified is true
    if (user.isEmailNotified && user.email) {
        try {
            yield (0, sendEmailNotification_1.sendEmailNotification)(user.email, payload.title, `<p>${payload.body}</p>`);
        }
        catch (error) {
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
            const response = yield firebaseAdmin_1.default.messaging().send(message);
            return response;
        }
        catch (error) {
            if (error.code === "messaging/invalid-registration-token") {
                throw new ApiErrors_1.default(400, "Invalid FCM registration token");
            }
            else if (error.code === "messaging/registration-token-not-registered") {
                throw new ApiErrors_1.default(404, "FCM token is no longer registered");
            }
            else {
                throw new ApiErrors_1.default(500, "Failed to send notification");
            }
        }
    }
    return { message: "Notification sent based on user preferences" };
});
// Send notifications to all users with valid FCM tokens
const sendNotifications = (senderId, req) => __awaiter(void 0, void 0, void 0, function* () {
    const users = yield prisma_1.prisma.user.findMany({
        where: {
            fcmToken: {},
        },
        select: {
            id: true,
            fcmToken: true,
        },
    });
    const notificationData = users.map((user) => ({
        senderId: senderId,
        receiverId: user.id,
        title: req.body.title,
        body: req.body.body,
    }));
    // Save notifications only if there is data
    if (notificationData.length > 0) {
        yield prisma_1.prisma.notifications.createMany({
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
    const response = yield firebaseAdmin_1.default.messaging().sendEachForMulticast(message);
    // Find indices of successful responses
    const successIndices = response.responses
        .map((res, idx) => res.success ? idx : null)
        .filter((idx) => idx !== null);
    // Collect failed tokens
    const failedTokens = response.responses
        .map((res, idx) => (!res.success ? fcmTokens[idx] : null))
        .filter((token) => token !== null);
    return {
        successCount: response.successCount,
        failureCount: response.failureCount,
        failedTokens,
        successIndices,
    };
});
const getNotificationsFromDB = (id) => __awaiter(void 0, void 0, void 0, function* () {
    // Check if user has in-app notifications enabled
    const user = yield prisma_1.prisma.user.findUnique({
        where: { id },
        select: { isAppNotified: true },
    });
    // If in-app notifications are disabled, return empty array
    if (!(user === null || user === void 0 ? void 0 : user.isAppNotified)) {
        return [];
    }
    const notifications = yield prisma_1.prisma.notifications.findMany({
        where: {
            receiverId: id,
        },
        orderBy: { createdAt: "desc" },
    });
    return notifications;
});
const isReadNotificationFromDB = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const notifications = yield prisma_1.prisma.notifications.findUnique({
        where: {
            id: id,
            read: false,
        },
    });
    if (!notifications) {
        throw new ApiErrors_1.default(404, "No unread notifications found for the user");
    }
    yield prisma_1.prisma.notifications.update({
        where: { id: id },
        data: { read: true },
    });
    return notifications;
});
const markNotificationAsRead = (notificationId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const notification = yield prisma_1.prisma.notifications.findUnique({
        where: { id: notificationId },
    });
    if (!notification) {
        throw new ApiErrors_1.default(404, "Notification not found");
    }
    if (notification.receiverId !== userId) {
        throw new ApiErrors_1.default(403, "You are not authorized to update this notification");
    }
    const updatedNotification = yield prisma_1.prisma.notifications.update({
        where: { id: notificationId },
        data: { read: true },
    });
    return updatedNotification;
});
const markAllNotificationsAsRead = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    yield prisma_1.prisma.notifications.updateMany({
        where: {
            receiverId: userId,
            read: false,
        },
        data: { read: true },
    });
    return { message: "All notifications marked as read" };
});
const getUnreadCount = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const count = yield prisma_1.prisma.notifications.count({
        where: {
            receiverId: userId,
            read: false,
        },
    });
    return { unreadCount: count };
});
exports.notificationServices = {
    sendSingleNotification,
    sendNotifications,
    getNotificationsFromDB,
    isReadNotificationFromDB,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    getUnreadCount,
};
