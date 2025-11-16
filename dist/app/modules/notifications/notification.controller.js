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
exports.notificationController = void 0;
// import catchAsync from "../../utils/catchAsync";
// import sendResponse from "../../utils/sendResponse";
const notification_service_1 = require("./notification.service");
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../middleware/sendResponse"));
const sendNotification = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const receiverId = req.params.id;
    const payload = req.body;
    const senderId = req.user.id;
    const notification = yield notification_service_1.notificationServices.sendSingleNotification(senderId, receiverId, payload);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "notification sent successfully",
        data: notification,
    });
}));
const sendNotifications = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = req.user.id;
    const notifications = yield notification_service_1.notificationServices.sendNotifications(userId, req);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "notifications sent successfully",
        data: notifications,
    });
}));
const getNotifications = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.user;
    const notifications = yield notification_service_1.notificationServices.getNotificationsFromDB(id);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "Notifications retrieved successfully",
        data: notifications,
    });
}));
const getSingleNotificationById = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const notificationId = req.params.notificationId;
    const notification = yield notification_service_1.notificationServices.isReadNotificationFromDB(notificationId);
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: 200,
        message: "Notification retrieved successfully",
        data: notification,
    });
}));
const markAsRead = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const userId = req.user.id;
    const notification = yield notification_service_1.notificationServices.markNotificationAsRead(id, userId);
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: 200,
        message: "Notification marked as read",
        data: notification,
    });
}));
const markAllAsRead = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = req.user.id;
    const result = yield notification_service_1.notificationServices.markAllNotificationsAsRead(userId);
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: 200,
        message: result.message,
        data: null,
    });
}));
const getUnreadCount = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = req.user.id;
    const result = yield notification_service_1.notificationServices.getUnreadCount(userId);
    (0, sendResponse_1.default)(res, {
        success: true,
        statusCode: 200,
        message: "Unread count retrieved successfully",
        data: result,
    });
}));
exports.notificationController = {
    sendNotification,
    sendNotifications,
    getNotifications,
    getSingleNotificationById,
    markAsRead,
    markAllAsRead,
    getUnreadCount,
};
