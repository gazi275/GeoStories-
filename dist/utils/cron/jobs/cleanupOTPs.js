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
exports.cleanupExpiredOTPs = cleanupExpiredOTPs;
const logger_1 = __importDefault(require("../../logger"));
const prisma_1 = require("../../prisma");
/**
 * Cleanup expired OTPs from database
 */
function cleanupExpiredOTPs() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const now = new Date();
            // Delete expired OTPs (older than their expiry time)
            const result = yield prisma_1.prisma.otp.deleteMany({
                where: {
                    expiry: {
                        lt: now,
                    },
                },
            });
            logger_1.default.info(`Cleaned up ${result.count} expired OTPs`);
        }
        catch (error) {
            logger_1.default.error("Error cleaning up expired OTPs:", error);
            throw error;
        }
    });
}
