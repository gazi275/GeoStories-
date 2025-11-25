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
exports.CommentReportServices = void 0;
const prisma_1 = require("../../../utils/prisma");
const ApiErrors_1 = __importDefault(require("../../error/ApiErrors"));
const http_status_codes_1 = require("http-status-codes");
const createCommentReport = (userId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    // Check if comment exists
    const comment = yield prisma_1.prisma.comment.findUnique({
        where: { id: payload.commentId },
    });
    if (!comment) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Comment not found");
    }
    // Check if user already reported this comment
    const existingReport = yield prisma_1.prisma.commentReport.findFirst({
        where: {
            commentId: payload.commentId,
            userId,
        },
    });
    if (existingReport) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "You have already reported this comment");
    }
    const commentReport = yield prisma_1.prisma.commentReport.create({
        data: {
            userId,
            commentId: payload.commentId,
            reason: payload.reason,
            notes: payload.notes,
        },
        include: {
            comment: {
                select: {
                    id: true,
                    content: true,
                    storyId: true,
                    userId: true,
                    createdAt: true,
                },
            },
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                },
            },
        },
    });
    return commentReport;
});
const getAllCommentReports = (query) => __awaiter(void 0, void 0, void 0, function* () {
    const { page = 1, limit = 10, commentId } = query;
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);
    const whereConditions = {};
    if (commentId) {
        whereConditions.commentId = commentId;
    }
    const totalCount = yield prisma_1.prisma.commentReport.count({
        where: whereConditions,
    });
    const commentReports = yield prisma_1.prisma.commentReport.findMany({
        where: whereConditions,
        skip,
        take,
        include: {
            comment: {
                select: {
                    id: true,
                    content: true,
                    storyId: true,
                    userId: true,
                    createdAt: true,
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            image: true,
                        },
                    },
                },
            },
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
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
        data: commentReports,
    };
});
const getSingleCommentReport = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const commentReport = yield prisma_1.prisma.commentReport.findUnique({
        where: {
            id,
        },
        include: {
            comment: {
                select: {
                    id: true,
                    content: true,
                    storyId: true,
                    userId: true,
                    createdAt: true,
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            image: true,
                        },
                    },
                },
            },
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                },
            },
        },
    });
    if (!commentReport) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Comment report not found");
    }
    return commentReport;
});
const deleteCommentReport = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const commentReport = yield prisma_1.prisma.commentReport.findUnique({
        where: {
            id,
        },
    });
    if (!commentReport) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Comment report not found");
    }
    yield prisma_1.prisma.commentReport.delete({
        where: {
            id,
        },
    });
    return commentReport;
});
// Admin can delete the reported comment
const deleteReportedComment = (commentId) => __awaiter(void 0, void 0, void 0, function* () {
    const comment = yield prisma_1.prisma.comment.findUnique({
        where: {
            id: commentId,
        },
    });
    if (!comment) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Comment not found");
    }
    // Delete all reports for this comment (will cascade automatically)
    yield prisma_1.prisma.comment.delete({
        where: {
            id: commentId,
        },
    });
    return { message: "Comment and all related reports deleted successfully" };
});
exports.CommentReportServices = {
    createCommentReport,
    getAllCommentReports,
    getSingleCommentReport,
    deleteCommentReport,
    deleteReportedComment,
};
