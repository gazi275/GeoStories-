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
exports.checkBanned = void 0;
const ApiErrors_1 = __importDefault(require("../error/ApiErrors"));
const http_status_codes_1 = require("http-status-codes");
const prisma_1 = require("../../utils/prisma");
/**
 * Middleware to check if user is banned
 * Use this middleware for actions that banned users should not be able to perform
 * (reactions, comments, replies)
 */
const checkBanned = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user || !req.user.id) {
            // If no user, skip ban check (auth middleware will handle authentication)
            return next();
        }
        const user = yield prisma_1.prisma.user.findUnique({
            where: { id: req.user.id },
            select: { isBanned: true }
        });
        if (!user) {
            throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.UNAUTHORIZED, "User not found!");
        }
        if (user.isBanned) {
            throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.FORBIDDEN, "You are banned from performing this action. Please contact support.");
        }
        next();
    }
    catch (err) {
        next(err);
    }
});
exports.checkBanned = checkBanned;
