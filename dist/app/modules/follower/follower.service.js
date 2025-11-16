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
exports.FollowerServices = void 0;
const prisma_1 = require("../../../utils/prisma");
const ApiErrors_1 = __importDefault(require("../../error/ApiErrors"));
const http_status_codes_1 = require("http-status-codes");
const followUser = (followerId, followeeId) => __awaiter(void 0, void 0, void 0, function* () {
    if (followerId === followeeId) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "You cannot follow yourself");
    }
    // Check if followee exists
    const followee = yield prisma_1.prisma.user.findUnique({
        where: { id: followeeId },
    });
    if (!followee) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User not found");
    }
    // Check if already following
    const existingFollow = yield prisma_1.prisma.followers.findFirst({
        where: {
            followerId,
            followeeId,
        },
    });
    if (existingFollow) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "Already following this user");
    }
    // Create follow relationship
    const follow = yield prisma_1.prisma.followers.create({
        data: {
            followerId,
            followeeId,
        },
        include: {
            followee: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                    bio: true,
                },
            },
        },
    });
    // Create notification for the followed user
    yield prisma_1.prisma.notifications.create({
        data: {
            receiverId: followeeId,
            senderId: followerId,
            title: "New Follower",
            body: `${followee.name || "Someone"} started following you`,
            read: false,
        },
    });
    return follow;
});
const unfollowUser = (followerId, followeeId) => __awaiter(void 0, void 0, void 0, function* () {
    const existingFollow = yield prisma_1.prisma.followers.findFirst({
        where: {
            followerId,
            followeeId,
        },
    });
    if (!existingFollow) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "You are not following this user");
    }
    yield prisma_1.prisma.followers.delete({
        where: {
            id: existingFollow.id,
        },
    });
    return { message: "Unfollowed successfully" };
});
const getFollowers = (userId, query) => __awaiter(void 0, void 0, void 0, function* () {
    const { page = 1, limit = 10 } = query;
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);
    const totalCount = yield prisma_1.prisma.followers.count({
        where: {
            followeeId: userId,
        },
    });
    const followers = yield prisma_1.prisma.followers.findMany({
        where: {
            followeeId: userId,
        },
        skip,
        take,
        include: {
            follower: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                    bio: true,
                    createdAt: true,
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
        data: followers.map((f) => (Object.assign(Object.assign({}, f.follower), { followedAt: f.createdAt }))),
    };
});
const getFollowing = (userId, query) => __awaiter(void 0, void 0, void 0, function* () {
    const { page = 1, limit = 10 } = query;
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);
    const totalCount = yield prisma_1.prisma.followers.count({
        where: {
            followerId: userId,
        },
    });
    const following = yield prisma_1.prisma.followers.findMany({
        where: {
            followerId: userId,
        },
        skip,
        take,
        include: {
            followee: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                    bio: true,
                    createdAt: true,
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
        data: following.map((f) => (Object.assign(Object.assign({}, f.followee), { followedAt: f.createdAt }))),
    };
});
const checkIsFollowing = (followerId, followeeId) => __awaiter(void 0, void 0, void 0, function* () {
    const follow = yield prisma_1.prisma.followers.findFirst({
        where: {
            followerId,
            followeeId,
        },
    });
    return !!follow;
});
exports.FollowerServices = {
    followUser,
    unfollowUser,
    getFollowers,
    getFollowing,
    checkIsFollowing,
};
