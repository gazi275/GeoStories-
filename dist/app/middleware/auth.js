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
exports.optionalAuth = void 0;
const ApiErrors_1 = __importDefault(require("../error/ApiErrors"));
const http_status_codes_1 = require("http-status-codes");
const jwtHelper_1 = require("../helper/jwtHelper");
const auth = (...roles) => {
    return (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const token = req.headers.authorization;
            if (!token || !token.startsWith("Bearer ")) {
                throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.UNAUTHORIZED, "You are not authorized!");
            }
            const accessToken = token.split("Bearer ")[1];
            const verifiedUser = jwtHelper_1.jwtHelpers.verifyToken(accessToken);
            req.user = verifiedUser;
            if (roles.length && !roles.includes(verifiedUser.role)) {
                throw new ApiErrors_1.default(http_status_codes_1.StatusCodes.FORBIDDEN, "Forbidden, You are not authorized!");
            }
            next();
        }
        catch (err) {
            next(err);
        }
    });
};
/**
 * Optional auth middleware - sets user if token exists, but doesn't throw error if missing
 * Use this for routes that can work with or without authentication
 */
const optionalAuth = () => {
    return (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const token = req.headers.authorization;
            // If no token, just continue without setting user
            if (!token || !token.startsWith("Bearer ")) {
                return next();
            }
            const accessToken = token.split("Bearer ")[1];
            try {
                const verifiedUser = jwtHelper_1.jwtHelpers.verifyToken(accessToken);
                req.user = verifiedUser;
            }
            catch (err) {
                // Invalid token - continue without user (don't throw error)
                // This allows anonymous access
            }
            next();
        }
        catch (err) {
            next(err);
        }
    });
};
exports.optionalAuth = optionalAuth;
exports.default = auth;
