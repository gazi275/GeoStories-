import { PrismaClient, Role } from "@prisma/client";
import { compare, hash } from "bcrypt";
import { jwtHelpers } from "../../helper/jwtHelper";
import { JwtPayload, Secret } from "jsonwebtoken";
import ApiError from "../../error/ApiErrors";
import { OTPFn } from "../../helper/OTPFn";
import OTPVerify from "../../helper/OTPVerify";
import { StatusCodes } from "http-status-codes";
import { stripe } from "../../../config/stripe";
import { createStripeCustomerAcc } from "../../helper/createStripeCustomerAcc";
import config from "../../../config";
import axios from "axios";

const prisma = new PrismaClient();
const logInFromDB = async (payload: {
  email: string;
  password: string;
  fcmToken?: string;
}) => {
  const findUser = await prisma.user.findUnique({
    where: {
      email: payload.email,
    },
  });
  if (!findUser) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }
  const comparePassword = await compare(payload.password, findUser.password);
  if (!comparePassword) {
    throw new ApiError(
      StatusCodes.NON_AUTHORITATIVE_INFORMATION,
      "Invalid password"
    );
  }

  if (findUser.status === "PENDING" && !findUser.isVerified) {
    OTPFn(findUser.email);
    throw new ApiError(
      401,
      "Please check your email address to verify your account"
    );
  }

  // Check if this is the first login
  const isFirstLogin = findUser.isFirstLogin;

  // Update FCM token and set isFirstLogin to false after first login
  const updateData: any = {};
  if (payload.fcmToken) {
    updateData.fcmToken = payload.fcmToken;
  }
  if (isFirstLogin) {
    updateData.isFirstLogin = false;
  }

  if (Object.keys(updateData).length > 0) {
    await prisma.user.update({
      where: {
        email: payload.email,
      },
      data: updateData,
    });
  }

  const userInfo = {
    email: findUser.email,
    name: findUser.name,
    id: findUser.id,
    image: findUser.image,
    role: findUser.role,
    status: findUser.status,
    fcmToken: payload.fcmToken || findUser.fcmToken,
    isFirstLogin, // Return the original value (true for first login, false for subsequent)
  };
  const token = jwtHelpers.generateToken(userInfo, { expiresIn: "30d" });
  return { accessToken: token, ...userInfo };
};

const verifyOtp = async (payload: { email: string; otp: number }) => {
  const { message } = await OTPVerify({ ...payload, time: "24h" });

  if (message) {
    const updateUserInfo = await prisma.user.update({
      where: {
        email: payload.email,
      },
      data: {
        status: "ACTIVE",
        isVerified: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phoneNumber: true,
        bio: true,
        status: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    await createStripeCustomerAcc(updateUserInfo);
    return updateUserInfo;
  }
};

const forgetPassword = async (payload: { email: string }) => {
  const findUser = await prisma.user.findUnique({
    where: {
      email: payload.email,
    },
  });
  if (!findUser) {
    throw new Error("User not found");
  }

  OTPFn(findUser.email);
  return;
};


const resetOtpVerify = async (payload: { email: string; otp: number }) => {
  const verifiedOtp = await prisma.otp.findUnique({
    where:{
      email: payload.email,
    },
    select:{
      otp:true,
      expiry:true,  
    }
  });

  if(!verifiedOtp){
    throw new ApiError(StatusCodes.NOT_FOUND, "OTP not found");
  }

  if(new Date() > new Date(verifiedOtp.expiry as any)){
    throw new ApiError(StatusCodes.BAD_REQUEST, "OTP expired");
  }

  if(String(verifiedOtp.otp) !== String(payload.otp)){
    throw new ApiError(StatusCodes.CONFLICT, "Invalid OTP");
  }

  await prisma.otp.delete({
    where:{
      email: payload.email,
    }
  });
  return { message: "OTP verified successfully" };
};

const resendOtp = async (payload: { email: string }) => {
  const findUser = await prisma.user.findUnique({
    where: {
      email: payload.email,
    },
  });
  if (!findUser) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }
  OTPFn(findUser.email);
};

const socialLogin = async (payload: {
  email: string;
  name: string;
  role: Role;
  image?: string;
}) => {
  const userData = await prisma.user.findUnique({
    where: {
      email: payload.email.trim(),
    },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      phoneNumber: true,
      bio: true,
      role: true,
      customerId: true,
      status: true,
      connectAccountId: true,
      isFirstLogin: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (userData) {
    // Existing user - check if first login
    const isFirstLogin = userData.isFirstLogin;
    
    // Update isFirstLogin to false after first social login
    if (isFirstLogin) {
      await prisma.user.update({
        where: { id: userData.id },
        data: { isFirstLogin: false },
      });
    }

    const accessToken = jwtHelpers.generateToken(
      { id: userData.id, email: userData.email, role: userData.role },
      { expiresIn: "24h" }
    );
    return {
      ...userData,
      accessToken,
      isFirstLogin, // Return true for first login, false for subsequent logins
    };
  } else {
    // New user - create account
    const result = await prisma.user.create({
      data: {
        ...payload,
        password: "12345678",
        status: "ACTIVE",
        isVerified: true,
        role: Role.USER,
        isFirstLogin: true, // First time login
      },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        customerId: true,
        status: true,
        connectAccountId: true,
        isFirstLogin: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    await createStripeCustomerAcc(result);

    const accessToken = jwtHelpers.generateToken(
      { id: result.id, email: result.email, role: result.role },
      { expiresIn: "24h" }
    );
    return {
      ...result,
      accessToken,
    };
  }
};

const resetPassword = async (payload: { email: string; password: string }) => {
 
  const findUser = await prisma.user.findUnique({
    where: {
      email: payload.email,
    },
  });

  console.log(payload.password);
  if (!findUser) {
    throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
  }
  const hashedPassword = await hash(payload.password, 10);
  const result = await prisma.user.update({
    where: {
      email: payload.email,
    },
    data: {
      password: hashedPassword,
    },
  });
  return result;
};

const verifyCaptcha = async (token: string) => {
  if (!token) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "reCAPTCHA token is required");
  }

  const secretKey = config.RECAPTCHA_SECRET_KEY;

  if (!secretKey) {
    throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR, "reCAPTCHA secret key not configured");
  }

  try {
    const response = await axios.post(
      `https://www.google.com/recaptcha/api/siteverify`,
      null,
      {
        params: {
          secret: secretKey,
          response: token,
        },
      }
    );

    const { success, score, action, challenge_ts, hostname, 'error-codes': errorCodes } = response.data;

    if (!success) {
      throw new ApiError(
        StatusCodes.BAD_REQUEST,
        `reCAPTCHA verification failed: ${errorCodes ? errorCodes.join(', ') : 'Invalid token'}`
      );
    }

    return {
      success: true,
      message: "reCAPTCHA verified successfully",
      data: {
        verified: true,
        challenge_ts,
        hostname,
      },
    };
  } catch (error: any) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(
      StatusCodes.INTERNAL_SERVER_ERROR,
      `reCAPTCHA verification error: ${error.message}`
    );
  }
};

export const authService = {
  logInFromDB,
  forgetPassword,
  verifyOtp,
  resendOtp,
  socialLogin,
  resetOtpVerify,
  resetPassword,
  verifyCaptcha,
};
