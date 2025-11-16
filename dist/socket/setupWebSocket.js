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
exports.typingUsers = exports.userSockets = exports.onlineUsers = void 0;
exports.setupWebSocket = setupWebSocket;
exports.sendToUser = sendToUser;
exports.getOnlineUsersCount = getOnlineUsersCount;
exports.isUserOnline = isUserOnline;
const ws_1 = require("ws");
const jwtHelper_1 = require("../app/helper/jwtHelper");
const logger_1 = __importDefault(require("../utils/logger"));
const prisma_1 = require("../utils/prisma");
const ONLINE_USERS_KEY = "online_users";
exports.onlineUsers = new Set();
exports.userSockets = new Map();
exports.typingUsers = new Map(); // Track typing users
// Heartbeat interval for connection health check
const HEARTBEAT_INTERVAL = 30000; // 30 seconds
const TYPING_TIMEOUT = 3000; // 3 seconds
function setupWebSocket(server) {
    return __awaiter(this, void 0, void 0, function* () {
        const wss = new ws_1.WebSocketServer({ server });
        logger_1.default.info("✅ WebSocket server is running");
        // Heartbeat mechanism to detect broken connections
        const heartbeatInterval = setInterval(() => {
            wss.clients.forEach((ws) => {
                if (ws.isAlive === false) {
                    logger_1.default.warn(`Terminating dead connection for user: ${ws.userId}`);
                    if (ws.userId) {
                        exports.onlineUsers.delete(ws.userId);
                        exports.userSockets.delete(ws.userId);
                        broadcastUserStatus(wss, ws.userId, false);
                    }
                    return ws.terminate();
                }
                ws.isAlive = false;
                ws.ping();
            });
        }, HEARTBEAT_INTERVAL);
        wss.on("close", () => {
            clearInterval(heartbeatInterval);
        });
        wss.on("connection", (ws) => {
            ws.isAlive = true;
            logger_1.default.info("New WebSocket connection established");
            // Pong response handler
            ws.on("pong", () => {
                ws.isAlive = true;
            });
            ws.on("message", (data) => __awaiter(this, void 0, void 0, function* () {
                try {
                    const parsedData = JSON.parse(data);
                    logger_1.default.debug(`WebSocket event: ${parsedData.event}`, { userId: ws.userId });
                    switch (parsedData.event) {
                        case "authenticate": {
                            const token = parsedData.token;
                            if (!token) {
                                ws.close();
                                return ws.send(JSON.stringify({
                                    event: "authorization",
                                    success: false,
                                    message: "Token is required for authentication!",
                                }));
                            }
                            const user = jwtHelper_1.jwtHelpers.verifyToken(token);
                            if (!user) {
                                ws.close();
                                return ws.send(JSON.stringify({
                                    event: "authorization",
                                    success: false,
                                    message: "Invalid token or user not found!",
                                }));
                            }
                            const { id } = user;
                            ws.userId = id;
                            exports.onlineUsers.add(id);
                            exports.userSockets.set(id, ws);
                            // Broadcast that user is online
                            broadcastUserStatus(wss, id, true);
                            // Send success response
                            ws.send(JSON.stringify({
                                event: "authenticated",
                                success: true,
                                userId: id,
                            }));
                            logger_1.default.info(`User authenticated: ${id}`);
                            break;
                        }
                        case "sendMessage": {
                            const { receiverId, message, images } = parsedData;
                            console.log("ws.userId ", ws.userId);
                            if (!ws.userId || !receiverId || !message) {
                                console.log("Invalid message payload");
                                return;
                            }
                            let room = yield prisma_1.prisma.room.findFirst({
                                where: {
                                    OR: [
                                        { senderId: ws.userId, receiverId },
                                        { senderId: receiverId, receiverId: ws.userId },
                                    ],
                                },
                            });
                            if (!room) {
                                room = yield prisma_1.prisma.room.create({
                                    data: { senderId: ws.userId, receiverId },
                                });
                            }
                            const chat = yield prisma_1.prisma.chat.create({
                                data: {
                                    senderId: ws.userId,
                                    receiverId,
                                    roomId: room.id,
                                    message,
                                    images: { set: images || [] },
                                },
                            });
                            const receiverSocket = exports.userSockets.get(receiverId);
                            if (receiverSocket) {
                                receiverSocket.send(JSON.stringify({ event: "message", data: chat }));
                            }
                            ws.send(JSON.stringify({ event: "message", data: chat }));
                            break;
                        }
                        case "project": {
                            ws.send(JSON.stringify({ parsedData }));
                            return;
                        }
                        case "fetchChats": {
                            const { receiverId, page, limit } = parsedData;
                            if (!ws.userId) {
                                console.log("User not authenticated");
                                return;
                            }
                            const room = yield prisma_1.prisma.room.findFirst({
                                where: {
                                    OR: [
                                        { senderId: ws.userId, receiverId },
                                        { senderId: receiverId, receiverId: ws.userId },
                                    ],
                                },
                            });
                            if (!room) {
                                ws.send(JSON.stringify({ event: "fetchChats", data: [] }));
                                return;
                            }
                            const chats = yield prisma_1.prisma.chat.findMany({
                                where: { roomId: room.id },
                                orderBy: { createdAt: "asc" },
                                skip: (page - 1) * limit,
                                take: limit,
                            });
                            yield prisma_1.prisma.chat.updateMany({
                                where: { roomId: room.id, receiverId: ws.userId },
                                data: { isRead: true },
                            });
                            ws.send(JSON.stringify({
                                event: "fetchChats",
                                data: chats,
                            }));
                            break;
                        }
                        case "onlineUsers": {
                            const onlineUserList = Array.from(exports.onlineUsers);
                            const user = yield prisma_1.prisma.user.findMany({
                                where: { id: { in: onlineUserList } },
                                select: {
                                    id: true,
                                    email: true,
                                    role: true,
                                },
                            });
                            ws.send(JSON.stringify({
                                event: "onlineUsers",
                                data: user,
                            }));
                            break;
                        }
                        case "unReadMessages": {
                            const { receiverId } = parsedData;
                            if (!ws.userId || !receiverId) {
                                console.log("Invalid unread messages payload");
                                return;
                            }
                            const room = yield prisma_1.prisma.room.findFirst({
                                where: {
                                    OR: [
                                        { senderId: ws.userId, receiverId },
                                        { senderId: receiverId, receiverId: ws.userId },
                                    ],
                                },
                            });
                            if (!room) {
                                ws.send(JSON.stringify({ event: "noUnreadMessages", data: [] }));
                                return;
                            }
                            const unReadMessages = yield prisma_1.prisma.chat.findMany({
                                where: { roomId: room.id, isRead: false, receiverId: ws.userId },
                            });
                            const unReadCount = unReadMessages.length;
                            ws.send(JSON.stringify({
                                event: "unReadMessages",
                                data: { messages: unReadMessages, count: unReadCount },
                            }));
                            break;
                        }
                        case "messageList": {
                            try {
                                // Fetch all rooms where the user is involved
                                const rooms = yield prisma_1.prisma.room.findMany({
                                    where: {
                                        OR: [{ senderId: ws.userId }, { receiverId: ws.userId }],
                                    },
                                    include: {
                                        chat: {
                                            orderBy: {
                                                createdAt: "desc",
                                            },
                                            take: 1, // Fetch only the latest message for each room
                                        },
                                    },
                                });
                                // Extract the relevant user IDs from the rooms
                                const userIds = rooms.map((room) => {
                                    return room.senderId === ws.userId ? room.receiverId : room.senderId;
                                });
                                // Fetch user profiles for the corresponding user IDs
                                const userInfos = yield prisma_1.prisma.user.findMany({
                                    where: {
                                        id: {
                                            in: userIds,
                                        },
                                    },
                                });
                                const userWithLastMessages = rooms.map((room) => {
                                    const otherUserId = room.senderId === ws.userId ? room.receiverId : room.senderId;
                                    const userInfo = otherUserId
                                        ? userInfos.find((u) => u.id === otherUserId)
                                        : undefined;
                                    return {
                                        user: userInfo || null,
                                        lastMessage: room.chat[0] || null,
                                    };
                                });
                                // Send the result back to the requesting client
                                ws.send(JSON.stringify({
                                    event: "messageList",
                                    data: userWithLastMessages,
                                }));
                            }
                            catch (error) {
                                console.error("Error fetching user list with last messages:", error);
                                ws.send(JSON.stringify({
                                    event: "error",
                                    message: "Failed to fetch users with last messages",
                                }));
                            }
                            break;
                        }
                        case "typing": {
                            const { receiverId, roomId, isTyping } = parsedData;
                            if (!ws.userId || !receiverId) {
                                return;
                            }
                            if (isTyping) {
                                exports.typingUsers.set(`${ws.userId}-${roomId}`, {
                                    userId: ws.userId,
                                    roomId,
                                    timestamp: Date.now(),
                                });
                            }
                            else {
                                exports.typingUsers.delete(`${ws.userId}-${roomId}`);
                            }
                            // Send typing indicator to receiver
                            const receiverSocket = exports.userSockets.get(receiverId);
                            if (receiverSocket) {
                                receiverSocket.send(JSON.stringify({
                                    event: "typingStatus",
                                    data: {
                                        userId: ws.userId,
                                        roomId,
                                        isTyping,
                                    },
                                }));
                            }
                            break;
                        }
                        case "getOnlineStatus": {
                            const { userIds } = parsedData;
                            if (!Array.isArray(userIds)) {
                                return;
                            }
                            const onlineStatus = userIds.map((userId) => ({
                                userId,
                                isOnline: exports.onlineUsers.has(userId),
                            }));
                            ws.send(JSON.stringify({
                                event: "onlineStatus",
                                data: onlineStatus,
                            }));
                            break;
                        }
                        default:
                            logger_1.default.warn("Unknown event type:", parsedData.event);
                    }
                }
                catch (error) {
                    logger_1.default.error("Error handling WebSocket message:", error);
                    ws.send(JSON.stringify({
                        event: "error",
                        message: "Failed to process message",
                    }));
                }
            }));
            ws.on("close", () => {
                if (ws.userId) {
                    exports.onlineUsers.delete(ws.userId);
                    exports.userSockets.delete(ws.userId);
                    // Remove from typing users
                    exports.typingUsers.forEach((value, key) => {
                        if (value.userId === ws.userId) {
                            exports.typingUsers.delete(key);
                        }
                    });
                    broadcastUserStatus(wss, ws.userId, false);
                    logger_1.default.info(`User disconnected: ${ws.userId}`);
                }
            });
            ws.on("error", (error) => {
                logger_1.default.error("WebSocket error:", error);
            });
        });
        // Clean up old typing indicators
        setInterval(() => {
            const now = Date.now();
            exports.typingUsers.forEach((value, key) => {
                if (now - value.timestamp > TYPING_TIMEOUT) {
                    exports.typingUsers.delete(key);
                }
            });
        }, 1000);
        return wss;
    });
}
// Broadcast user online/offline status
function broadcastUserStatus(wss, userId, isOnline) {
    broadcastToAll(wss, {
        event: "userStatus",
        data: { userId, isOnline, timestamp: Date.now() },
    });
}
function broadcastToAll(wss, message) {
    wss.clients.forEach((client) => {
        if (client.readyState === ws_1.WebSocket.OPEN) {
            client.send(JSON.stringify(message));
        }
    });
}
// Send message to specific user
function sendToUser(userId, message) {
    const socket = exports.userSockets.get(userId);
    if (socket && socket.readyState === ws_1.WebSocket.OPEN) {
        socket.send(JSON.stringify(message));
        return true;
    }
    return false;
}
// Get online users count
function getOnlineUsersCount() {
    return exports.onlineUsers.size;
}
// Check if user is online
function isUserOnline(userId) {
    return exports.onlineUsers.has(userId);
}
