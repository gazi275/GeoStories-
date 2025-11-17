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
exports.userServices = void 0;
const ApiErrors_1 = __importDefault(require("../../error/ApiErrors"));
const http_status_codes_1 = require("http-status-codes");
const bcrypt_1 = require("bcrypt");
const OTPFn_1 = require("../../helper/OTPFn");
const uploadFile_1 = require("../../helper/uploadFile");
const prisma_1 = require("../../../utils/prisma");
const createUserIntoDB = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const findUser = yield prisma_1.prisma.user.findUnique({
        where: {
            email: payload.email,
        },
    });
    if (findUser && (findUser === null || findUser === void 0 ? void 0 : findUser.isVerified)) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User already exists");
    }
    if (findUser && !(findUser === null || findUser === void 0 ? void 0 : findUser.isVerified)) {
        yield (0, OTPFn_1.OTPFn)(payload.email);
        return;
    }
    const newPass = yield (0, bcrypt_1.hash)(payload.password, 10);
    const result = yield prisma_1.prisma.user.create({
        data: Object.assign(Object.assign({}, payload), { password: newPass }),
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            status: true,
            createdAt: true,
            updatedAt: true,
        },
    });
    (0, OTPFn_1.OTPFn)(payload.email);
    return result;
});
const changePasswordIntoDB = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const findUser = yield prisma_1.prisma.user.findUnique({
        where: {
            id,
        },
    });
    if (!findUser) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User not found");
    }
    const comparePassword = yield (0, bcrypt_1.compare)(payload.oldPassword, findUser.password);
    if (!comparePassword) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NON_AUTHORITATIVE_INFORMATION, "Invalid password");
    }
    const hashedPassword = yield (0, bcrypt_1.hash)(payload.newPassword, 10);
    const result = yield prisma_1.prisma.user.update({
        where: {
            id,
        },
        data: {
            password: hashedPassword,
        },
    });
    return result;
});
const updateUserIntoDB = (id, payload, image) => __awaiter(void 0, void 0, void 0, function* () {
    const userImage = yield (0, uploadFile_1.getImageUrl)(image);
    const findUser = yield prisma_1.prisma.user.findUnique({
        where: {
            id,
        },
    });
    if (!findUser) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User not found");
    }
    // Parse form-data string values to correct types
    const parsedData = Object.assign({}, payload);
    // Convert string to Float for latitude/longitude
    if (parsedData.latitude !== undefined && parsedData.latitude !== null && parsedData.latitude !== '') {
        parsedData.latitude = parseFloat(parsedData.latitude);
    }
    else {
        delete parsedData.latitude;
    }
    if (parsedData.longitude !== undefined && parsedData.longitude !== null && parsedData.longitude !== '') {
        parsedData.longitude = parseFloat(parsedData.longitude);
    }
    else {
        delete parsedData.longitude;
    }
    // Convert string to Boolean for isPGContent and isRContent
    if (parsedData.isPGContent !== undefined) {
        parsedData.isPGContent = parsedData.isPGContent === 'true' || parsedData.isPGContent === true;
    }
    if (parsedData.isRContent !== undefined) {
        parsedData.isRContent = parsedData.isRContent === 'true' || parsedData.isRContent === true;
    }
    const result = yield prisma_1.prisma.user.update({
        where: {
            id,
        },
        data: Object.assign(Object.assign({}, parsedData), { image: userImage !== null && userImage !== void 0 ? userImage : undefined }),
        select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
            phoneNumber: true,
            bio: true,
            status: true,
            isVerified: true,
            createdAt: true,
            updatedAt: true,
        },
    });
    return result;
});
const getMyProfile = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.prisma.user.findUnique({
        where: {
            id,
        },
        select: {
            id: true,
            name: true,
            email: true,
            phoneNumber: true,
            bio: true,
            status: true,
            isVerified: true,
            image: true,
            role: true,
            createdAt: true,
            updatedAt: true,
        },
    });
    if (!result) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User not found");
    }
    // Get user stats
    const [totalStories, totalFollowers, totalFollowing, totalLikes] = yield Promise.all([
        prisma_1.prisma.story.count({ where: { userId: id, isActive: true } }),
        prisma_1.prisma.followers.count({ where: { followeeId: id } }),
        prisma_1.prisma.followers.count({ where: { followerId: id } }),
        prisma_1.prisma.reaction.count({
            where: {
                story: { userId: id }
            }
        }),
    ]);
    return Object.assign(Object.assign({}, result), { stats: {
            totalStories,
            totalFollowers,
            totalFollowing,
            totalLikes,
        } });
});
const getUserById = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.prisma.user.findUnique({
        where: {
            id,
        },
        select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
            phoneNumber: true,
            bio: true,
            createdAt: true,
            updatedAt: true,
        },
    });
    if (!result) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User not found");
    }
    // Get user stats
    const [totalStories, totalFollowers, totalFollowing, totalLikes] = yield Promise.all([
        prisma_1.prisma.story.count({ where: { userId: id, isActive: true } }),
        prisma_1.prisma.followers.count({ where: { followeeId: id } }),
        prisma_1.prisma.followers.count({ where: { followerId: id } }),
        prisma_1.prisma.reaction.count({
            where: {
                story: { userId: id }
            }
        }),
    ]);
    return Object.assign(Object.assign({}, result), { stats: {
            totalStories,
            totalFollowers,
            totalFollowing,
            totalLikes,
        } });
});
const deleteUserFromDB = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const findUser = yield prisma_1.prisma.user.findUnique({
        where: {
            id,
        },
    });
    if (!findUser) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User not found");
    }
    const result = yield prisma_1.prisma.user.delete({
        where: {
            id,
        },
    });
    return result;
});
exports.userServices = {
    createUserIntoDB,
    updateUserIntoDB,
    changePasswordIntoDB,
    getMyProfile,
    getUserById,
    deleteUserFromDB,
};
