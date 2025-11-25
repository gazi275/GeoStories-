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
exports.CommentServices = void 0;
const prisma_1 = require("../../../utils/prisma");
const ApiErrors_1 = __importDefault(require("../../error/ApiErrors"));
const http_status_codes_1 = require("http-status-codes");
const timeFormatter_1 = require("../../helper/timeFormatter");
const points_service_1 = require("../points/points.service");
const createComment = (payload, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const { storyId, content } = payload;
    // Check if story exists
    const story = yield prisma_1.prisma.story.findUnique({
        where: { id: storyId },
        select: { userId: true, title: true },
    });
    if (!story) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Story not found");
    }
    const comment = yield prisma_1.prisma.comment.create({
        data: {
            storyId,
            userId,
            content,
        },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    image: true,
                },
            },
        },
    });
    // Add points for comment (1 point if > 50 characters)
    yield points_service_1.PointsServices.handleCommentPoints(userId, content.length);
    // Notify story author if it's not their own story
    if (story.userId && story.userId !== userId) {
        yield prisma_1.prisma.notifications.create({
            data: {
                receiverId: story.userId,
                senderId: userId,
                title: "New Comment",
                body: `Someone commented on your story "${story.title}"`,
                read: false,
            },
        });
    }
    return comment;
});
const createReply = (payload, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const { commentId, content, replyToId } = payload;
    // Check if comment exists
    const comment = yield prisma_1.prisma.comment.findUnique({
        where: { id: commentId },
        select: {
            userId: true,
            storyId: true,
        },
    });
    if (!comment) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Comment not found");
    }
    const reply = yield prisma_1.prisma.reply.create({
        data: {
            commentId,
            userId,
            content,
            replyToId: replyToId || null,
        },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    image: true,
                },
            },
        },
    });
    // Notify comment author if it's not their own comment
    if (comment.userId && comment.userId !== userId) {
        yield prisma_1.prisma.notifications.create({
            data: {
                receiverId: comment.userId,
                senderId: userId,
                title: "New Reply",
                body: `Someone replied to your comment`,
                read: false,
            },
        });
    }
    return reply;
});
const getAllComments = (query) => __awaiter(void 0, void 0, void 0, function* () {
    const { page = 1, limit = 10, storyId } = query;
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);
    const whereConditions = {};
    if (storyId) {
        whereConditions.storyId = storyId;
    }
    const totalCount = yield prisma_1.prisma.comment.count({
        where: whereConditions,
    });
    const comments = yield prisma_1.prisma.comment.findMany({
        where: whereConditions,
        skip,
        take,
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    image: true,
                },
            },
            replies: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            image: true,
                        },
                    },
                    commentReactions: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    name: true,
                                    image: true,
                                },
                            },
                        },
                    },
                    _count: {
                        select: {
                            commentReactions: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: "asc",
                },
            },
            commentReactions: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            image: true,
                        },
                    },
                },
            },
            _count: {
                select: {
                    replies: true,
                    commentReactions: true,
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
    return {
        meta: {
            page: Number(page),
            limit: Number(limit),
            totalCount,
            totalPages: Math.ceil(totalCount / Number(limit)),
        },
        data: comments.map((comment) => ({
            id: comment.id,
            content: comment.content,
            user: comment.user,
            totalReplies: comment._count.replies,
            totalReactions: comment._count.commentReactions,
            replies: comment.replies.map((reply) => ({
                id: reply.id,
                content: reply.content,
                user: reply.user,
                totalReactions: reply._count.commentReactions,
                reactions: reply.commentReactions,
                createdAt: reply.createdAt,
                timeAgo: (0, timeFormatter_1.timeAgo)(reply.createdAt),
            })),
            reactions: comment.commentReactions,
            createdAt: comment.createdAt,
            timeAgo: (0, timeFormatter_1.timeAgo)(comment.createdAt),
        })),
    };
});
const getSingleComment = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const comment = yield prisma_1.prisma.comment.findUnique({
        where: { id },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    image: true,
                },
            },
            replies: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            image: true,
                        },
                    },
                    commentReactions: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    name: true,
                                    image: true,
                                },
                            },
                        },
                    },
                    _count: {
                        select: {
                            commentReactions: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: "asc",
                },
            },
            commentReactions: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            image: true,
                        },
                    },
                },
            },
            _count: {
                select: {
                    replies: true,
                    commentReactions: true,
                },
            },
        },
    });
    if (!comment) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Comment not found");
    }
    return {
        id: comment.id,
        content: comment.content,
        user: comment.user,
        totalReplies: comment._count.replies,
        totalReactions: comment._count.commentReactions,
        replies: comment.replies.map((reply) => ({
            id: reply.id,
            content: reply.content,
            user: reply.user,
            totalReactions: reply._count.commentReactions,
            reactions: reply.commentReactions,
            createdAt: reply.createdAt,
            timeAgo: (0, timeFormatter_1.timeAgo)(reply.createdAt),
        })),
        reactions: comment.commentReactions,
        createdAt: comment.createdAt,
        timeAgo: (0, timeFormatter_1.timeAgo)(comment.createdAt),
    };
});
const updateComment = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const comment = yield prisma_1.prisma.comment.update({
        where: { id },
        data: payload,
    });
    return comment;
});
const deleteComment = (id, userId, userRole) => __awaiter(void 0, void 0, void 0, function* () {
    const comment = yield prisma_1.prisma.comment.findUnique({
        where: { id },
    });
    if (!comment) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Comment not found");
    }
    // Check if user is the comment owner or admin
    const isOwner = comment.userId === userId;
    const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';
    if (!isOwner && !isAdmin) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.FORBIDDEN, "You don't have permission to delete this comment");
    }
    yield prisma_1.prisma.comment.delete({
        where: { id },
    });
    return comment;
});
const deleteReply = (id, userId, userRole) => __awaiter(void 0, void 0, void 0, function* () {
    const reply = yield prisma_1.prisma.reply.findUnique({
        where: { id },
    });
    if (!reply) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Reply not found");
    }
    // Check if user is the reply owner or admin
    const isOwner = reply.userId === userId;
    const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';
    if (!isOwner && !isAdmin) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.FORBIDDEN, "You don't have permission to delete this reply");
    }
    yield prisma_1.prisma.reply.delete({
        where: { id },
    });
    return reply;
});
exports.CommentServices = {
    createComment,
    createReply,
    getAllComments,
    getSingleComment,
    updateComment,
    deleteComment,
    deleteReply,
};
