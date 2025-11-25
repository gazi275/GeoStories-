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
const nodemailer_1 = __importDefault(require("nodemailer"));
// Calculate points needed to reach next level
const calculatePointsToNextLevel = (currentPoints, currentLevel) => {
    const levelThresholds = [
        { level: 1, minPoints: 0, maxPoints: 199 },
        { level: 2, minPoints: 200, maxPoints: 499 },
        { level: 3, minPoints: 500, maxPoints: 999 },
        { level: 4, minPoints: 1000, maxPoints: 1999 },
        { level: 5, minPoints: 2000, maxPoints: 4999 },
        { level: 6, minPoints: 5000, maxPoints: 9999 },
        { level: 7, minPoints: 10000, maxPoints: 19999 },
        { level: 8, minPoints: 20000, maxPoints: 49999 },
        { level: 9, minPoints: 50000, maxPoints: 99999 },
        { level: 10, minPoints: 100000, maxPoints: Infinity },
    ];
    const currentLevelData = levelThresholds.find(l => l.level === currentLevel);
    if (!currentLevelData || currentLevel === 10) {
        return 0; // Max level reached
    }
    const nextLevelThreshold = levelThresholds.find(l => l.level === currentLevel + 1);
    if (!nextLevelThreshold) {
        return 0;
    }
    return nextLevelThreshold.minPoints - currentPoints;
};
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
const getAllUsersFromDB = (query) => __awaiter(void 0, void 0, void 0, function* () {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const skip = (page - 1) * limit;
    const users = yield prisma_1.prisma.user.findMany({
        skip,
        take: limit,
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            image: true,
            phoneNumber: true,
            bio: true,
            isBanned: true,
            isVerified: true,
            createdAt: true,
            updatedAt: true,
        },
    });
    const totalUsers = yield prisma_1.prisma.user.count();
    return {
        users,
        totalUsers,
        currentPage: page,
        totalPages: Math.ceil(totalUsers / limit),
    };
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
    // Convert string to Boolean for is13Plus and is18Plus
    if (parsedData.is13Plus !== undefined) {
        parsedData.is13Plus = parsedData.is13Plus === 'true' || parsedData.is13Plus === true;
    }
    if (parsedData.is18Plus !== undefined) {
        parsedData.is18Plus = parsedData.is18Plus === 'true' || parsedData.is18Plus === true;
    }
    const result = yield prisma_1.prisma.user.update({
        where: {
            id,
        },
        data: Object.assign(Object.assign({}, parsedData), { image: userImage !== null && userImage !== void 0 ? userImage : undefined })
    });
    return result;
});
const getMyProfile = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.prisma.user.findUnique({
        where: {
            id,
        },
    });
    if (!result) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User not found");
    }
    // Calculate points to next level
    const pointsToNextLevel = calculatePointsToNextLevel(result.points, result.level);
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
    return Object.assign(Object.assign({}, result), { pointsToNextLevel, stats: {
            totalStories,
            totalFollowers,
            totalFollowing,
            totalLikes,
        } });
});
const getUserById = (id, loggedInUserId) => __awaiter(void 0, void 0, void 0, function* () {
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
            points: true,
            level: true,
            badges: true,
            createdAt: true,
            updatedAt: true,
        },
    });
    if (!result) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User not found");
    }
    // Calculate points to next level
    const pointsToNextLevel = calculatePointsToNextLevel(result.points, result.level);
    // Get user stats and follow status
    const [totalStories, totalFollowers, totalFollowing, totalLikes, followRelation] = yield Promise.all([
        prisma_1.prisma.story.count({ where: { userId: id, isActive: true } }),
        prisma_1.prisma.followers.count({ where: { followeeId: id } }),
        prisma_1.prisma.followers.count({ where: { followerId: id } }),
        prisma_1.prisma.reaction.count({
            where: {
                story: { userId: id }
            }
        }),
        loggedInUserId ? prisma_1.prisma.followers.findFirst({
            where: {
                followerId: loggedInUserId,
                followeeId: id,
            }
        }) : Promise.resolve(null),
    ]);
    return Object.assign(Object.assign({}, result), { isFollowing: !!followRelation, pointsToNextLevel, stats: {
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
const toggleUserBan = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma_1.prisma.user.findUnique({
        where: { id },
        select: { isBanned: true, email: true, name: true }
    });
    if (!user) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User not found");
    }
    const newBanStatus = !user.isBanned;
    // Toggle the ban status
    const result = yield prisma_1.prisma.user.update({
        where: { id },
        data: {
            isBanned: newBanStatus,
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isBanned: true,
            createdAt: true,
            updatedAt: true,
            bio: true,
            image: true,
        },
    });
    // Send email if user is banned
    if (newBanStatus) {
        const adminEmail = "gaziazad270@gmail.com";
        const transporter = nodemailer_1.default.createTransport({
            service: "gmail",
            auth: {
                user: adminEmail,
                pass: process.env.MAIL_PASS,
            },
        });
        const mailOptions = {
            from: `"Support Team"<${adminEmail}>`,
            to: user.email,
            subject: "Account Restricted - Action Required",
            html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; padding: 30px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); background-color: #ffffff; border: 1px solid #e0e0e0;">
          <h2 style="color: #e74c3c; margin-bottom: 10px;">⚠️ Account Restricted</h2>
          <p style="font-size: 16px; color: #555;">Hello, ${user.name}</p>
          <p style="font-size: 16px; color: #555;">Your account has been temporarily restricted from performing certain actions.</p>
          
          <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 5px;">
            <p style="margin: 0; color: #856404; font-weight: bold;">Restrictions Applied:</p>
            <ul style="color: #856404; margin: 10px 0;">
              <li>Cannot react to stories, comments, or replies</li>
              <li>Cannot create comments or replies</li>
              <li>Cannot create new stories</li>
            </ul>
          </div>

          <p style="font-size: 16px; color: #555;">If you believe this is a mistake or would like to appeal this decision, please contact our support team.</p>
          
          <div style="text-align: center; margin-top: 30px;">
            <p style="font-size: 14px; color: #999;">Thank you for your understanding.</p>
            <p style="font-size: 14px; color: #999;">- Support Team</p>
          </div>
        </div>
      `,
        };
        try {
            yield transporter.sendMail(mailOptions);
        }
        catch (error) {
            console.error("Failed to send ban notification email:", error);
        }
    }
    return result;
});
exports.userServices = {
    createUserIntoDB,
    updateUserIntoDB,
    changePasswordIntoDB,
    getMyProfile,
    getUserById,
    deleteUserFromDB,
    toggleUserBan,
    getAllUsersFromDB,
};
