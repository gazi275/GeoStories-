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

const updateUserIntoDB = async (id: string, payload: any, image: any) => {
  const userImage = await getImageUrl(image);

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

  const result = await prisma.user.update({
    where: {
      id,
    },
    data: {
      ...parsedData,
      image: userImage ?? undefined,
    },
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
};

const getMyProfile = async (id: string) => {
  const result = await prisma.user.findUnique({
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
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }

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
    stats: {
      totalStories,
      totalFollowers,
      totalFollowing,
      totalLikes,
    },
  };
};

const getUserById = async (id: string) => {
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
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!result) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }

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

export const userServices = {
  createUserIntoDB,
  updateUserIntoDB,
  changePasswordIntoDB,
  getMyProfile,
  getUserById,
  deleteUserFromDB,
};
