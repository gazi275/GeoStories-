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
exports.ReactionServices = void 0;
const prisma_1 = require("../../../utils/prisma");
const ApiErrors_1 = __importDefault(require("../../error/ApiErrors"));
const http_status_codes_1 = require("http-status-codes");
// Story Reactions
const createOrUpdateStoryReaction = (userId, storyId, type) => __awaiter(void 0, void 0, void 0, function* () {
    // Check if story exists
    const story = yield prisma_1.prisma.story.findUnique({
        where: { id: storyId },
        select: { userId: true, title: true },
    });
    if (!story) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Story not found");
    }
    // Check if user already reacted to this story
    const existingReaction = yield prisma_1.prisma.reaction.findFirst({
        where: {
            userId,
            storyId,
        },
    });
    let reaction;
    if (existingReaction) {
        // Update existing reaction
        reaction = yield prisma_1.prisma.reaction.update({
            where: { id: existingReaction.id },
            data: { type },
        });
    }
    else {
        // Create new reaction
        reaction = yield prisma_1.prisma.reaction.create({
            data: {
                userId,
                storyId,
                type,
            },
        });
        // Increment totalLikesGiven for the user
        yield prisma_1.prisma.user.update({
            where: { id: userId },
            data: {
                totalLikesGiven: { increment: 1 },
            },
        });
        // Notify story author if it's not their own story
        if (story.userId && story.userId !== userId) {
            yield prisma_1.prisma.notifications.create({
                data: {
                    receiverId: story.userId,
                    senderId: userId,
                    title: "New Reaction",
                    body: `Someone reacted to your story "${story.title}"`,
                    read: false,
                },
            });
        }
    }
    return reaction;
});
const removeStoryReaction = (userId, storyId) => __awaiter(void 0, void 0, void 0, function* () {
    const reaction = yield prisma_1.prisma.reaction.findFirst({
        where: {
            userId,
            storyId,
        },
    });
    if (!reaction) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Reaction not found");
    }
    yield prisma_1.prisma.reaction.delete({
        where: { id: reaction.id },
    });
    return { message: "Reaction removed successfully" };
});
// Comment Reactions
const createOrUpdateCommentReaction = (userId, commentId, type) => __awaiter(void 0, void 0, void 0, function* () {
    // Check if comment exists
    const comment = yield prisma_1.prisma.comment.findUnique({
        where: { id: commentId },
        select: {
            userId: true,
            content: true,
            storyId: true,
        },
    });
    if (!comment) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Comment not found");
    }
    // Check if user already reacted to this comment
    const existingReaction = yield prisma_1.prisma.commentReaction.findFirst({
        where: {
            userId,
            commentId,
        },
    });
    let reaction;
    if (existingReaction) {
        // Update existing reaction
        reaction = yield prisma_1.prisma.commentReaction.update({
            where: { id: existingReaction.id },
            data: { type },
        });
    }
    else {
        // Create new reaction
        reaction = yield prisma_1.prisma.commentReaction.create({
            data: {
                userId,
                commentId,
                type,
            },
        });
        // Notify comment author if it's not their own comment
        if (comment.userId && comment.userId !== userId) {
            yield prisma_1.prisma.notifications.create({
                data: {
                    receiverId: comment.userId,
                    senderId: userId,
                    title: "Reaction on Comment",
                    body: `Someone reacted to your comment`,
                    read: false,
                },
            });
        }
    }
    return reaction;
});
const removeCommentReaction = (userId, commentId) => __awaiter(void 0, void 0, void 0, function* () {
    const reaction = yield prisma_1.prisma.commentReaction.findFirst({
        where: {
            userId,
            commentId,
        },
    });
    if (!reaction) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Reaction not found");
    }
    yield prisma_1.prisma.commentReaction.delete({
        where: { id: reaction.id },
    });
    return { message: "Reaction removed successfully" };
});
// Reply Reactions  
const createOrUpdateReplyReaction = (userId, replyId, type) => __awaiter(void 0, void 0, void 0, function* () {
    // Check if reply exists
    const reply = yield prisma_1.prisma.reply.findUnique({
        where: { id: replyId },
        select: { userId: true },
    });
    if (!reply) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Reply not found");
    }
    // Check if user already reacted to this reply
    const existingReaction = yield prisma_1.prisma.commentReaction.findFirst({
        where: {
            userId,
            replyId,
        },
    });
    let reaction;
    if (existingReaction) {
        // Update existing reaction
        reaction = yield prisma_1.prisma.commentReaction.update({
            where: { id: existingReaction.id },
            data: { type },
        });
    }
    else {
        // Create new reaction
        reaction = yield prisma_1.prisma.commentReaction.create({
            data: {
                userId,
                replyId,
                type,
            },
        });
        // Notify reply author if it's not their own reply
        if (reply.userId && reply.userId !== userId) {
            yield prisma_1.prisma.notifications.create({
                data: {
                    receiverId: reply.userId,
                    senderId: userId,
                    title: "Reaction on Reply",
                    body: `Someone reacted to your reply`,
                    read: false,
                },
            });
        }
    }
    return reaction;
});
const removeReplyReaction = (userId, replyId) => __awaiter(void 0, void 0, void 0, function* () {
    const reaction = yield prisma_1.prisma.commentReaction.findFirst({
        where: {
            userId,
            replyId,
        },
    });
    if (!reaction) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "Reaction not found");
    }
    yield prisma_1.prisma.commentReaction.delete({
        where: { id: reaction.id },
    });
    return { message: "Reaction removed successfully" };
});
exports.ReactionServices = {
    createOrUpdateStoryReaction,
    removeStoryReaction,
    createOrUpdateCommentReaction,
    removeCommentReaction,
    createOrUpdateReplyReaction,
    removeReplyReaction,
};
