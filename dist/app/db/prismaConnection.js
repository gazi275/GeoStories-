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
exports.PrismaConnection = void 0;
const bcrypt_1 = require("bcrypt");
const prisma_1 = require("../../utils/prisma");
const PrismaConnection = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Test database connection
        yield prisma_1.prisma.$connect();
        console.log("✅ Database connected successfully");
        // Check if admin user exists
        const User = yield prisma_1.prisma.user.findUnique({
            where: {
                email: "admin123@gmail.com"
            }
        });
        const newPass = yield (0, bcrypt_1.hash)(process.env.ADMIN_PASS, 10);
        if (!User) {
            yield prisma_1.prisma.user.create({
                data: {
                    email: "admin123@gmail.com",
                    password: newPass,
                    name: "Admin",
                    role: "ADMIN",
                    status: "ACTIVE",
                }
            });
            console.log("✅ Admin user created successfully");
        }
    }
    catch (error) {
        console.error("❌ Database connection error:", error);
        throw error;
    }
});
exports.PrismaConnection = PrismaConnection;
