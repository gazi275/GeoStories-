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
exports.authService = void 0;
const client_1 = require("@prisma/client");
const bcrypt_1 = require("bcrypt");
const jwtHelper_1 = require("../../helper/jwtHelper");
const ApiErrors_1 = __importDefault(require("../../error/ApiErrors"));
const OTPFn_1 = require("../../helper/OTPFn");
const OTPVerify_1 = __importDefault(require("../../helper/OTPVerify"));
const http_status_codes_1 = require("http-status-codes");
const createStripeCustomerAcc_1 = require("../../helper/createStripeCustomerAcc");
const config_1 = __importDefault(require("../../../config"));
const axios_1 = __importDefault(require("axios"));
const prisma = new client_1.PrismaClient();
const logInFromDB = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const findUser = yield prisma.user.findUnique({
        where: {
            email: payload.email,
        },
    });
    if (!findUser) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User not found");
    }
    const comparePassword = yield (0, bcrypt_1.compare)(payload.password, findUser.password);
    if (!comparePassword) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NON_AUTHORITATIVE_INFORMATION, "Invalid password");
    }
    if (findUser.status === "PENDING" && !findUser.isVerified) {
        (0, OTPFn_1.OTPFn)(findUser.email);
        throw new ApiErrors_1.default(401, "Please check your email address to verify your account");
    }
    if (payload.fcmToken) {
        yield prisma.user.update({
            where: {
                email: payload.email,
            },
            data: {
                fcmToken: payload.fcmToken,
            },
        });
    }
    const userInfo = {
        email: findUser.email,
        name: findUser.name,
        id: findUser.id,
        image: findUser.image,
        role: findUser.role,
        status: findUser.status,
        fcmToken: findUser.fcmToken,
    };
    const token = jwtHelper_1.jwtHelpers.generateToken(userInfo, { expiresIn: "30d" });
    return Object.assign({ accessToken: token }, userInfo);
});
const verifyOtp = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const { message } = yield (0, OTPVerify_1.default)(Object.assign(Object.assign({}, payload), { time: "24h" }));
    if (message) {
        const updateUserInfo = yield prisma.user.update({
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
        yield (0, createStripeCustomerAcc_1.createStripeCustomerAcc)(updateUserInfo);
        return updateUserInfo;
    }
});
const forgetPassword = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const findUser = yield prisma.user.findUnique({
        where: {
            email: payload.email,
        },
    });
    if (!findUser) {
        throw new Error("User not found");
    }
    (0, OTPFn_1.OTPFn)(findUser.email);
    return;
});
const resetOtpVerify = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const verifiedOtp = yield prisma.otp.findUnique({
        where: {
            email: payload.email,
        },
        select: {
            otp: true,
            expiry: true,
        }
    });
    if (!verifiedOtp) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "OTP not found");
    }
    if (new Date() > new Date(verifiedOtp.expiry)) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "OTP expired");
    }
    if (String(verifiedOtp.otp) !== String(payload.otp)) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.CONFLICT, "Invalid OTP");
    }
    yield prisma.otp.delete({
        where: {
            email: payload.email,
        }
    });
    return { message: "OTP verified successfully" };
});
const resendOtp = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const findUser = yield prisma.user.findUnique({
        where: {
            email: payload.email,
        },
    });
    if (!findUser) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User not found");
    }
    (0, OTPFn_1.OTPFn)(findUser.email);
});
const socialLogin = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const userData = yield prisma.user.findUnique({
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
            createdAt: true,
            updatedAt: true,
        },
    });
    if (userData) {
        const accessToken = jwtHelper_1.jwtHelpers.generateToken({ id: userData.id, email: userData.email, role: userData.role }, { expiresIn: "24h" });
        return Object.assign(Object.assign({}, userData), { accessToken });
    }
    else {
        const result = yield prisma.user.create({
            data: Object.assign(Object.assign({}, payload), { password: "12345678", status: "ACTIVE", isVerified: true, role: client_1.Role.USER }),
            select: {
                id: true,
                name: true,
                email: true,
                image: true,
                role: true,
                customerId: true,
                status: true,
                connectAccountId: true,
                createdAt: true,
                updatedAt: true,
            },
        });
        yield (0, createStripeCustomerAcc_1.createStripeCustomerAcc)(result);
        const accessToken = jwtHelper_1.jwtHelpers.generateToken({ id: result.id, email: result.email, role: result.role }, { expiresIn: "24h" });
        return Object.assign(Object.assign({}, result), { accessToken });
    }
});
const resetPassword = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const findUser = yield prisma.user.findUnique({
        where: {
            email: payload.email,
        },
    });
    console.log(payload.password);
    if (!findUser) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.NOT_FOUND, "User not found");
    }
    const hashedPassword = yield (0, bcrypt_1.hash)(payload.password, 10);
    const result = yield prisma.user.update({
        where: {
            email: payload.email,
        },
        data: {
            password: hashedPassword,
        },
    });
    return result;
});
const verifyCaptcha = (token) => __awaiter(void 0, void 0, void 0, function* () {
    if (!token) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, "reCAPTCHA token is required");
    }
    const secretKey = config_1.default.RECAPTCHA_SECRET_KEY;
    if (!secretKey) {
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.INTERNAL_SERVER_ERROR, "reCAPTCHA secret key not configured");
    }
    try {
        const response = yield axios_1.default.post(`https://www.google.com/recaptcha/api/siteverify`, null, {
            params: {
                secret: secretKey,
                response: token,
            },
        });
        const { success, score, action, challenge_ts, hostname, 'error-codes': errorCodes } = response.data;
        if (!success) {
            throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.BAD_REQUEST, `reCAPTCHA verification failed: ${errorCodes ? errorCodes.join(', ') : 'Invalid token'}`);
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
    }
    catch (error) {
        if (error instanceof ApiErrors_1.default) {
            throw error;
        }
        throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.INTERNAL_SERVER_ERROR, `reCAPTCHA verification error: ${error.message}`);
    }
});
exports.authService = {
    logInFromDB,
    forgetPassword,
    verifyOtp,
    resendOtp,
    socialLogin,
    resetOtpVerify,
    resetPassword,
    verifyCaptcha,
};
