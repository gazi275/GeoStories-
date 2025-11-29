import { User } from "@prisma/client";
import ApiError from "../../error/ApiErrors";
import { StatusCodes } from "http-status-codes";
import { compare, hash } from "bcrypt";
import jwt, { JwtPayload } from "jsonwebtoken";
import { OTPFn } from "../../helper/OTPFn";
import OTPVerify from "../../helper/OTPVerify";
import { getImageUrl } from "../../helper/uploadFile";
import { prisma } from "../../../utils/prisma";
import { jwtHelpers } from "../../helper/jwtHelper";
import nodemailer from "nodemailer";

// Calculate points needed to reach next level
const calculatePointsToNextLevel = (currentPoints: number, currentLevel: number): number => {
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

const createUserIntoDB = async (payload: User) => {
  const findUser = await prisma.user.findUnique({
    where: {
      email: payload.email,
    },
  });
  if (findUser && findUser?.isVerified) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User already exists");
  }
  if (findUser && !findUser?.isVerified) {
    await OTPFn(payload.email);
    return;
  }

  const newPass = await hash(payload.password, 10);

  const result = await prisma.user.create({
    data: {
      ...payload,
      password: newPass,
    },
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
  OTPFn(payload.email);
  return result;
};

const getAllUsersFromDB = async (query: any) => {
  const page = parseInt(query.page as string) || 1;
  const limit = parseInt(query.limit as string) || 10;
  const skip = (page - 1) * limit;
  const users = await prisma.user.findMany({
    skip,
    take: limit,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      image: true,
      phoneNumber: true,
      bio: true,
      isBanned: true,
      isVerified: true,
      createdAt: true,
      updatedAt: true,
      points: true,
      level: true,
      badges: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
  const totalUsers = await prisma.user.count();

  return {
    users,
    totalUsers,
    currentPage: page,
    totalPages: Math.ceil(totalUsers / limit),
  };
};

const getBannedUsersFromDB = async (query: any) => {
  const page = parseInt(query.page as string) || 1;
  const limit = parseInt(query.limit as string) || 10;
  const skip = (page - 1) * limit;
  
  const bannedUsers = await prisma.user.findMany({
    where: {
      isBanned: true,
    },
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
    orderBy: {
      updatedAt: 'desc',
    },
  });
  
  const totalBannedUsers = await prisma.user.count({
    where: {
      isBanned: true,
    },
  });

  return {
    users: bannedUsers,
    totalUsers: totalBannedUsers,
    currentPage: page,
    totalPages: Math.ceil(totalBannedUsers / limit),
  };
};

const changePasswordIntoDB = async (id: string, payload: any) => {
  const findUser = await prisma.user.findUnique({
    where: {
      id,
    },
  });
  if (!findUser) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }
  const comparePassword = await compare(payload.oldPassword, findUser.password);
  if (!comparePassword) {
    throw new ApiError(
      StatusCodes.NON_AUTHORITATIVE_INFORMATION,
      "Invalid password"
    );
  }

  const hashedPassword = await hash(payload.newPassword, 10);
  const result = await prisma.user.update({
    where: {
      id,
    },
    data: {
      password: hashedPassword,
    },
  });
  return result;
};

const updateUserIntoDB = async (id: string, payload: any, image?: any) => {
  

  const findUser = await prisma.user.findUnique({
    where: {
      id,
    },
  });
  if (!findUser) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }

  // Parse form-data string values to correct types
  const parsedData: any = { ...payload };
  
  // Convert string to Float for latitude/longitude
  if (parsedData.latitude !== undefined && parsedData.latitude !== null && parsedData.latitude !== '') {
    parsedData.latitude = parseFloat(parsedData.latitude);
  } else {
    delete parsedData.latitude;
  }
  
  if (parsedData.longitude !== undefined && parsedData.longitude !== null && parsedData.longitude !== '') {
    parsedData.longitude = parseFloat(parsedData.longitude);
  } else {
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

  // Prepare update data
  const updateData: any = { ...parsedData };
  
  // Only update image if new image is provided
  if (image) {
    const userImage = await getImageUrl(image);
    updateData.image = userImage;
  }

  const result = await prisma.user.update({
    where: {
      id,
    },
    data: updateData,
  });
  return result;
};

const getMyProfile = async (id: string) => {
  const result = await prisma.user.findUnique({
    where: {
      id,
    },
  });

  if (!result) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }

  // Calculate points to next level
  const pointsToNextLevel = calculatePointsToNextLevel(result.points, result.level);

  // Get user stats
  const [totalStories, totalFollowers, totalFollowing, totalLikes] = await Promise.all([
    prisma.story.count({ where: { userId: id, isActive: true } }),
    prisma.followers.count({ where: { followeeId: id } }),
    prisma.followers.count({ where: { followerId: id } }),
    prisma.reaction.count({ 
      where: { 
        story: { userId: id } 
      } 
    }),
  ]);

  return {
    ...result,
    pointsToNextLevel,
    stats: {
      totalStories,
      totalFollowers,
      totalFollowing,
      totalLikes,
    },
  };
};

const getUserById = async (id: string, loggedInUserId?: string) => {
  const result = await prisma.user.findUnique({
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
      isBanned: true,
      isVerified: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!result) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }

  // Calculate points to next level
  const pointsToNextLevel = calculatePointsToNextLevel(result.points, result.level);

  // Get user stats and follow status
  const [totalStories, totalFollowers, totalFollowing, totalLikes, followRelation] = await Promise.all([
    prisma.story.count({ where: { userId: id, isActive: true } }),
    prisma.followers.count({ where: { followeeId: id } }),
    prisma.followers.count({ where: { followerId: id } }),
    prisma.reaction.count({ 
      where: { 
        story: { userId: id } 
      } 
    }),
    loggedInUserId ? prisma.followers.findFirst({
      where: {
        followerId: loggedInUserId,
        followeeId: id,
      }
    }) : Promise.resolve(null),
  ]);

  return {
    ...result,
    isFollowing: !!followRelation,
    pointsToNextLevel,
    stats: {
      totalStories,
      totalFollowers,
      totalFollowing,
      totalLikes,
    },
  };
};

const deleteUserFromDB = async (id: string) => {
  const findUser = await prisma.user.findUnique({
    where: {
      id,
    },
  });
  if (!findUser) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }
  const result = await prisma.user.delete({
    where: {
      id,
    },
  });
  return result;
};

const toggleUserBan = async (id: string) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: { isBanned: true, email: true, name: true }
  });

  if (!user) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }

  const newBanStatus = !user.isBanned;

  // Toggle the ban status
  const result = await prisma.user.update({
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
    const transporter = nodemailer.createTransport({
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
      await transporter.sendMail(mailOptions);
    } catch (error) {
      console.error("Failed to send ban notification email:", error);
    }
  }

  return result;
};

export const userServices = {
  createUserIntoDB,
  updateUserIntoDB,
  changePasswordIntoDB,
  getMyProfile,
  getUserById,
  deleteUserFromDB,
  toggleUserBan,
  getAllUsersFromDB,
  getBannedUsersFromDB,
};
