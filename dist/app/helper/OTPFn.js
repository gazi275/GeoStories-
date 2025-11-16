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
Object.defineProperty(exports, "__esModule", { value: true });
exports.OTPFn = void 0;
const client_1 = require("@prisma/client");
const sendMailFn_1 = require("./sendMailFn");
const prisma = new client_1.PrismaClient();
const OTPFn = (email) => __awaiter(void 0, void 0, void 0, function* () {
    const OTP_EXPIRY_TIME = 5 * 60 * 1000; // OTP valid for 5 minutes
    const expiry = new Date(Date.now() + OTP_EXPIRY_TIME);
    const otp = Math.floor(100000 + Math.random() * 900000);
    yield (0, sendMailFn_1.sendEmailFn)(email, otp);
    const updateOTP = yield prisma.otp.upsert({
        where: {
            email: email
        },
        update: {
            otp: otp,
            expiry: expiry
        },
        create: {
            email: email,
            otp: otp,
            expiry: expiry
        }
    });
    return updateOTP;
});
exports.OTPFn = OTPFn;
