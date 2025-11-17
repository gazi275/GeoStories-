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
exports.StoryServices = void 0;
const prisma_1 = require("../../../utils/prisma");
const ApiErrors_1 = __importDefault(require("../../error/ApiErrors"));
const geolocation_1 = require("../../helper/geolocation");
const timeFormatter_1 = require("../../helper/timeFormatter");
const follower_service_1 = require("../follower/follower.service");
const uploadFile_1 = require("../../helper/uploadFile");
const notifyNearbyUsers = (storyId, storyAuthorId, lat, lon) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const nearbyUsers = yield prisma_1.prisma.user.findMany({
            where: {
                AND: [
                    { id: { not: storyAuthorId } },
                    { latitude: { not: null } },
                    { longitude: { not: null } },
                ],
            },
            select: {
                id: true,
                name: true,
                latitude: true,
                longitude: true,
            },
        });
        const usersToNotify = nearbyUsers.filter((user) => {
            if (user.latitude && user.longitude) {
                return (0, geolocation_1.isWithinRadius)(lat, lon, user.latitude, user.longitude, 2);
            }
            return false;
        });
        if (usersToNotify.length > 0) {
            yield prisma_1.prisma.notifications.createMany({
                data: usersToNotify.map((user) => ({
                    receiverId: user.id,
                    senderId: storyAuthorId,
                    title: "New Story Nearby",
                    body: "A new story was posted near your location",
                    read: false,
                })),
            });
        }
    }
    catch (error) {
        console.error("Error notifying nearby users:", error);
    }
});
const createStory = (payload, userId, image) => __awaiter(void 0, void 0, void 0, function* () {
    // Handle image upload
    const storyImageUrl = yield (0, uploadFile_1.getImageUrl)(image);
    // Parse form-data string values to correct types
    const parsedPayload = Object.assign({}, payload);
    // Convert latitude and longitude from string to Float
    if (parsedPayload.latitude !== undefined && parsedPayload.latitude !== null && parsedPayload.latitude !== '') {
        parsedPayload.latitude = parseFloat(parsedPayload.latitude);
    }
    else {
        delete parsedPayload.latitude;
    }
    if (parsedPayload.longitude !== undefined && parsedPayload.longitude !== null && parsedPayload.longitude !== '') {
        parsedPayload.longitude = parseFloat(parsedPayload.longitude);
    }
    else {
        delete parsedPayload.longitude;
    }
    // Convert boolean strings to actual booleans
    if (parsedPayload.isAnonymous !== undefined) {
        parsedPayload.isAnonymous = parsedPayload.isAnonymous === 'true' || parsedPayload.isAnonymous === true;
    }
    if (parsedPayload.isPGContent !== undefined) {
        parsedPayload.isPGContent = parsedPayload.isPGContent === 'true' || parsedPayload.isPGContent === true;
    }
    if (parsedPayload.isRContent !== undefined) {
        parsedPayload.isRContent = parsedPayload.isRContent === 'true' || parsedPayload.isRContent === true;
    }
    // Parse tags if it's a string
    if (parsedPayload.tags && typeof parsedPayload.tags === 'string') {
        try {
            // Try to parse as JSON array first
            parsedPayload.tags = JSON.parse(parsedPayload.tags);
        }
        catch (error) {
            // If not valid JSON, split by comma and clean up
            parsedPayload.tags = parsedPayload.tags
                .replace(/^\[|\]$/g, '') // Remove leading [ and trailing ]
                .split(',')
                .map((tag) => tag.trim())
                .filter((tag) => tag.length > 0); // Remove empty strings
        }
    }
    // Ensure tags is always an array
    if (!Array.isArray(parsedPayload.tags)) {
        parsedPayload.tags = [];
    }
    const storyData = {
        title: parsedPayload.title,
        description: parsedPayload.description,
        image: storyImageUrl !== null && storyImageUrl !== void 0 ? storyImageUrl : parsedPayload.image, // Use uploaded image or provided URL
        latitude: parsedPayload.latitude,
        longitude: parsedPayload.longitude,
        imageLink: parsedPayload.imageLink,
        tags: parsedPayload.tags || [],
        source: parsedPayload.source,
        placeName: parsedPayload.placeName,
        isAnonymous: parsedPayload.isAnonymous || false,
        isPGContent: parsedPayload.isPGContent || false,
        isRContent: parsedPayload.isRContent || false,
    };
    if (!userId) {
        storyData.isAnonymous = true;
    }
    if (!parsedPayload.isAnonymous) {
        storyData.userId = userId;
    }
    const story = yield prisma_1.prisma.story.create({
        data: storyData,
        include: {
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
    if (story.latitude && story.longitude && userId) {
        notifyNearbyUsers(story.id, userId, story.latitude, story.longitude);
    }
    return story;
});
const getAllStorys = (query, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const { page = 1, limit = 10, search, place, radius = 2, isApproved, userId: filterByUserId, } = query;
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);
    const whereConditions = {
        isActive: true,
    };
    if (isApproved !== undefined) {
        whereConditions.isApproved = isApproved === "true";
    }
    else {
        whereConditions.isApproved = true;
    }
    if (search) {
        whereConditions.OR = [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
            { tags: { has: search } },
        ];
    }
    if (filterByUserId) {
        whereConditions.userId = filterByUserId;
    }
    let stories = [];
    let totalCount = 0;
    if (place) {
        const coordinates = (0, geolocation_1.getCoordinatesFromPlace)(place);
        if (!coordinates) {
            throw new ApiErrors_1.default(400, `Location "${place}" not found. Please try a different location.`);
        }
        const allStories = yield prisma_1.prisma.story.findMany({
            where: whereConditions,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        image: true,
                        latitude: true,
                        longitude: true,
                    },
                },
                reactions: true,
                comments: true,
                _count: {
                    select: {
                        reactions: true,
                        comments: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });
        const filteredStories = allStories.filter((story) => {
            if (story.latitude && story.longitude) {
                return (0, geolocation_1.isWithinRadius)(coordinates.latitude, coordinates.longitude, story.latitude, story.longitude, Number(radius));
            }
            return false;
        });
        totalCount = filteredStories.length;
        stories = filteredStories.slice(skip, skip + take);
    }
    else {
        totalCount = yield prisma_1.prisma.story.count({
            where: whereConditions,
        });
        stories = yield prisma_1.prisma.story.findMany({
            where: whereConditions,
            skip,
            take,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        image: true,
                        latitude: true,
                        longitude: true,
                    },
                },
                reactions: true,
                comments: true,
                _count: {
                    select: {
                        reactions: true,
                        comments: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });
    }
    // Fetch current user's location once (optimization)
    let currentUser = null;
    if (userId) {
        currentUser = yield prisma_1.prisma.user.findUnique({
            where: { id: userId },
            select: { latitude: true, longitude: true },
        });
    }
    const enrichedStories = yield Promise.all(stories.map((story) => __awaiter(void 0, void 0, void 0, function* () {
        var _a, _b, _c, _d;
        let distance = null;
        let isFollowing = false;
        if (userId && currentUser) {
            // Calculate distance if both user and story have coordinates
            if (currentUser.latitude &&
                currentUser.longitude &&
                story.latitude &&
                story.longitude) {
                const distInMiles = (0, geolocation_1.calculateDistanceInMiles)(currentUser.latitude, currentUser.longitude, story.latitude, story.longitude);
                distance = (0, geolocation_1.formatDistanceInMiles)(distInMiles);
            }
            if (story.userId && story.userId !== userId) {
                isFollowing = yield follower_service_1.FollowerServices.checkIsFollowing(userId, story.userId);
            }
        }
        return {
            id: story.id,
            title: story.title,
            description: story.description,
            image: story.image,
            imageLink: story.imageLink,
            tags: story.tags,
            placeName: story.placeName,
            isAnonymous: story.isAnonymous,
            isApproved: story.isApproved,
            author: story.isAnonymous
                ? null
                : {
                    id: (_a = story.user) === null || _a === void 0 ? void 0 : _a.id,
                    name: (_b = story.user) === null || _b === void 0 ? void 0 : _b.name,
                    email: (_c = story.user) === null || _c === void 0 ? void 0 : _c.email,
                    image: (_d = story.user) === null || _d === void 0 ? void 0 : _d.image,
                },
            totalLikes: story._count.reactions,
            totalComments: story._count.comments,
            timeAgo: (0, timeFormatter_1.timeAgo)(story.createdAt),
            distance,
            isFollowing,
            createdAt: story.createdAt,
            updatedAt: story.updatedAt,
        };
    })));
    return {
        meta: {
            page: Number(page),
            limit: Number(limit),
            totalCount,
            totalPages: Math.ceil(totalCount / Number(limit)),
        },
        data: enrichedStories,
    };
});
const getSingleStory = (id, userId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    const story = yield prisma_1.prisma.story.findUnique({
        where: { id },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                    latitude: true,
                    longitude: true,
                },
            },
            comments: {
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
            },
            reactions: {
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
                    reactions: true,
                    comments: true,
                },
            },
        },
    });
    if (!story) {
        throw new ApiErrors_1.default(400, "Story not found");
    }
    let distance = null;
    let isFollowing = false;
    if (userId) {
        const currentUser = yield prisma_1.prisma.user.findUnique({
            where: { id: userId },
            select: { latitude: true, longitude: true },
        });
        if ((currentUser === null || currentUser === void 0 ? void 0 : currentUser.latitude) &&
            (currentUser === null || currentUser === void 0 ? void 0 : currentUser.longitude) &&
            story.latitude &&
            story.longitude) {
            const distInMiles = (0, geolocation_1.calculateDistanceInMiles)(currentUser.latitude, currentUser.longitude, story.latitude, story.longitude);
            distance = (0, geolocation_1.formatDistanceInMiles)(distInMiles);
        }
        if (story.userId && story.userId !== userId) {
            isFollowing = yield follower_service_1.FollowerServices.checkIsFollowing(userId, story.userId);
        }
    }
    const reactionsByType = story.reactions.reduce((acc, reaction) => {
        if (!acc[reaction.type]) {
            acc[reaction.type] = [];
        }
        acc[reaction.type].push({
            id: reaction.user.id,
            name: reaction.user.name,
            image: reaction.user.image,
        });
        return acc;
    }, {});
    return {
        id: story.id,
        title: story.title,
        description: story.description,
        image: story.image,
        imageLink: story.imageLink,
        tags: story.tags,
        placeName: story.placeName,
        isAnonymous: story.isAnonymous,
        isApproved: story.isApproved,
        author: story.isAnonymous
            ? null
            : {
                id: (_a = story.user) === null || _a === void 0 ? void 0 : _a.id,
                name: (_b = story.user) === null || _b === void 0 ? void 0 : _b.name,
                email: (_c = story.user) === null || _c === void 0 ? void 0 : _c.email,
                image: (_d = story.user) === null || _d === void 0 ? void 0 : _d.image,
            },
        totalLikes: story._count.reactions,
        totalComments: story._count.comments,
        reactions: reactionsByType,
        comments: story.comments.map((comment) => ({
            id: comment.id,
            content: comment.content,
            user: comment.user,
            totalReplies: comment._count.replies,
            totalReactions: comment._count.commentReactions,
            replies: comment.replies,
            reactions: comment.commentReactions,
            createdAt: comment.createdAt,
            timeAgo: (0, timeFormatter_1.timeAgo)(comment.createdAt),
        })),
        timeAgo: (0, timeFormatter_1.timeAgo)(story.createdAt),
        distance,
        isFollowing,
        createdAt: story.createdAt,
        updatedAt: story.updatedAt,
    };
});
const updateStory = (id, payload, image) => __awaiter(void 0, void 0, void 0, function* () {
    // Handle image upload if provided
    const storyImageUrl = yield (0, uploadFile_1.getImageUrl)(image);
    // Parse form-data string values to correct types
    const parsedPayload = Object.assign({}, payload);
    // Convert latitude and longitude from string to Float
    if (parsedPayload.latitude !== undefined && parsedPayload.latitude !== null && parsedPayload.latitude !== '') {
        parsedPayload.latitude = parseFloat(parsedPayload.latitude);
    }
    else {
        delete parsedPayload.latitude;
    }
    if (parsedPayload.longitude !== undefined && parsedPayload.longitude !== null && parsedPayload.longitude !== '') {
        parsedPayload.longitude = parseFloat(parsedPayload.longitude);
    }
    else {
        delete parsedPayload.longitude;
    }
    // Convert boolean strings to actual booleans
    if (parsedPayload.isAnonymous !== undefined) {
        parsedPayload.isAnonymous = parsedPayload.isAnonymous === 'true' || parsedPayload.isAnonymous === true;
    }
    if (parsedPayload.isPGContent !== undefined) {
        parsedPayload.isPGContent = parsedPayload.isPGContent === 'true' || parsedPayload.isPGContent === true;
    }
    if (parsedPayload.isRContent !== undefined) {
        parsedPayload.isRContent = parsedPayload.isRContent === 'true' || parsedPayload.isRContent === true;
    }
    if (parsedPayload.isActive !== undefined) {
        parsedPayload.isActive = parsedPayload.isActive === 'true' || parsedPayload.isActive === true;
    }
    if (parsedPayload.isApproved !== undefined) {
        parsedPayload.isApproved = parsedPayload.isApproved === 'true' || parsedPayload.isApproved === true;
    }
    // Parse tags if it's a string
    if (parsedPayload.tags && typeof parsedPayload.tags === 'string') {
        try {
            // Try to parse as JSON array first
            parsedPayload.tags = JSON.parse(parsedPayload.tags);
        }
        catch (error) {
            // If not valid JSON, split by comma and clean up
            parsedPayload.tags = parsedPayload.tags
                .replace(/^\[|\]$/g, '') // Remove leading [ and trailing ]
                .split(',')
                .map((tag) => tag.trim())
                .filter((tag) => tag.length > 0); // Remove empty strings
        }
    }
    // Ensure tags is always an array if provided
    if (parsedPayload.tags && !Array.isArray(parsedPayload.tags)) {
        parsedPayload.tags = [];
    }
    const updateData = Object.assign({}, parsedPayload);
    // If new image uploaded, use it
    if (storyImageUrl) {
        updateData.image = storyImageUrl;
    }
    const story = yield prisma_1.prisma.story.update({
        where: { id },
        data: updateData,
    });
    return story;
});
const deleteStory = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const story = yield prisma_1.prisma.story.findUnique({
        where: { id },
    });
    if (!story) {
        throw new ApiErrors_1.default(400, "Story not found");
    }
    yield prisma_1.prisma.story.delete({
        where: { id },
    });
    return story;
});
const getMyStories = (userId, query) => __awaiter(void 0, void 0, void 0, function* () {
    const { page = 1, limit = 10 } = query;
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);
    const totalCount = yield prisma_1.prisma.story.count({
        where: {
            userId,
            isActive: true,
        },
    });
    const stories = yield prisma_1.prisma.story.findMany({
        where: {
            userId,
            isActive: true,
        },
        skip,
        take,
        include: {
            _count: {
                select: {
                    reactions: true,
                    comments: true,
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
    // Get current user's location for distance calculation
    const currentUser = yield prisma_1.prisma.user.findUnique({
        where: { id: userId },
        select: { latitude: true, longitude: true },
    });
    return {
        meta: {
            page: Number(page),
            limit: Number(limit),
            totalCount,
            totalPages: Math.ceil(totalCount / Number(limit)),
        },
        data: stories.map((story) => {
            let distance = null;
            // Calculate distance if both user and story have coordinates
            if ((currentUser === null || currentUser === void 0 ? void 0 : currentUser.latitude) &&
                (currentUser === null || currentUser === void 0 ? void 0 : currentUser.longitude) &&
                story.latitude &&
                story.longitude) {
                const distInMiles = (0, geolocation_1.calculateDistanceInMiles)(currentUser.latitude, currentUser.longitude, story.latitude, story.longitude);
                distance = (0, geolocation_1.formatDistanceInMiles)(distInMiles);
            }
            return Object.assign(Object.assign({}, story), { totalLikes: story._count.reactions, totalComments: story._count.comments, timeAgo: (0, timeFormatter_1.timeAgo)(story.createdAt), distance });
        }),
    };
});
const saveStory = (userId, storyId) => __awaiter(void 0, void 0, void 0, function* () {
    const story = yield prisma_1.prisma.story.findUnique({
        where: { id: storyId },
    });
    if (!story) {
        throw new ApiErrors_1.default(404, "Story not found");
    }
    const existingSave = yield prisma_1.prisma.savedStory.findFirst({
        where: {
            userId,
            storyId,
        },
    });
    if (existingSave) {
        throw new ApiErrors_1.default(400, "Story already saved");
    }
    const savedStory = yield prisma_1.prisma.savedStory.create({
        data: {
            userId,
            storyId,
        },
        include: {
            story: true,
        },
    });
    return savedStory;
});
const unsaveStory = (userId, storyId) => __awaiter(void 0, void 0, void 0, function* () {
    const savedStory = yield prisma_1.prisma.savedStory.findFirst({
        where: {
            userId,
            storyId,
        },
    });
    if (!savedStory) {
        throw new ApiErrors_1.default(400, "Story not saved");
    }
    yield prisma_1.prisma.savedStory.delete({
        where: {
            id: savedStory.id,
        },
    });
    return { message: "Story unsaved successfully" };
});
const getSavedStories = (userId, query) => __awaiter(void 0, void 0, void 0, function* () {
    const { page = 1, limit = 10 } = query;
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);
    const totalCount = yield prisma_1.prisma.savedStory.count({
        where: { userId },
    });
    const savedStories = yield prisma_1.prisma.savedStory.findMany({
        where: { userId },
        skip,
        take,
        include: {
            story: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            image: true,
                            latitude: true,
                            longitude: true,
                        },
                    },
                    _count: {
                        select: {
                            reactions: true,
                            comments: true,
                        },
                    },
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
    // Get current user's location for distance calculation
    const currentUser = yield prisma_1.prisma.user.findUnique({
        where: { id: userId },
        select: { latitude: true, longitude: true },
    });
    return {
        meta: {
            page: Number(page),
            limit: Number(limit),
            totalCount,
            totalPages: Math.ceil(totalCount / Number(limit)),
        },
        data: savedStories.map((saved) => {
            let distance = null;
            // Calculate distance if both user and story have coordinates
            if ((currentUser === null || currentUser === void 0 ? void 0 : currentUser.latitude) &&
                (currentUser === null || currentUser === void 0 ? void 0 : currentUser.longitude) &&
                saved.story.latitude &&
                saved.story.longitude) {
                const distInMiles = (0, geolocation_1.calculateDistanceInMiles)(currentUser.latitude, currentUser.longitude, saved.story.latitude, saved.story.longitude);
                distance = (0, geolocation_1.formatDistanceInMiles)(distInMiles);
            }
            return Object.assign(Object.assign({}, saved.story), { savedAt: saved.createdAt, totalLikes: saved.story._count.reactions, totalComments: saved.story._count.comments, timeAgo: (0, timeFormatter_1.timeAgo)(saved.story.createdAt), distance });
        }),
    };
});
// Update story status (PENDING, APPROVED, REJECTED)
// When APPROVED: isActive = true
// When PENDING or REJECTED: isActive = false
const updateStoryStatus = (storyId, newStatus, adminId) => __awaiter(void 0, void 0, void 0, function* () {
    const story = yield prisma_1.prisma.story.findUnique({
        where: { id: storyId },
    });
    if (!story) {
        throw new ApiErrors_1.default(404, "Story not found");
    }
    const updateData = {
        status: newStatus,
        isActive: newStatus === "APPROVED", // Only APPROVED stories are active
    };
    if (newStatus === "APPROVED") {
        updateData.approvedBy = adminId;
        updateData.approvedAt = new Date();
        updateData.rejectedAt = null;
    }
    else if (newStatus === "REJECTED") {
        updateData.rejectedAt = new Date();
    }
    const updatedStory = yield prisma_1.prisma.story.update({
        where: { id: storyId },
        data: updateData,
    });
    // Send notification to story author
    if (updatedStory.userId) {
        const notificationMessages = {
            APPROVED: `Your story "${story.title}" has been approved and is now active`,
            REJECTED: `Your story "${story.title}" has been rejected`,
            PENDING: `Your story "${story.title}" status has been changed to pending`,
        };
        yield prisma_1.prisma.notifications.create({
            data: {
                receiverId: updatedStory.userId,
                senderId: adminId,
                title: `Story ${newStatus}`,
                body: notificationMessages[newStatus],
                read: false,
            },
        });
    }
    return updatedStory;
});
// Get stories by status
const getStoriesByStatus = (statusParam, query) => __awaiter(void 0, void 0, void 0, function* () {
    const { page = 1, limit = 10 } = query;
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);
    const totalCount = yield prisma_1.prisma.story.count({
        where: { status: statusParam },
    });
    const stories = yield prisma_1.prisma.story.findMany({
        where: { status: statusParam },
        skip,
        take,
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                },
            },
            approvedByUser: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
            _count: {
                select: {
                    reactions: true,
                    comments: true,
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
        data: stories.map((story) => (Object.assign(Object.assign({}, story), { totalLikes: story._count.reactions, totalComments: story._count.comments, timeAgo: (0, timeFormatter_1.timeAgo)(story.createdAt) }))),
    };
});
exports.StoryServices = {
    createStory,
    getAllStorys,
    getSingleStory,
    updateStory,
    deleteStory,
    getMyStories,
    saveStory,
    unsaveStory,
    getSavedStories,
    updateStoryStatus,
    getStoriesByStatus,
};
