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
exports.StoryReportServices = void 0;
const prisma_1 = require("../../../utils/prisma");
const ApiErrors_1 = __importDefault(require("../../error/ApiErrors"));
const createStoryReport = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const storyReport = yield prisma_1.prisma.storyReport.create({
        data: payload,
    });
    return storyReport;
});
const getAllStoryReports = (query) => __awaiter(void 0, void 0, void 0, function* () {
    const { page = 1, limit = 10 } = query;
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);
    const whereConditions = {};
    const totalCount = yield prisma_1.prisma.storyReport.count({
        where: whereConditions,
    });
    const storyReports = yield prisma_1.prisma.storyReport.findMany({
        where: whereConditions,
        skip,
        take,
    });
    return {
        meta: {
            page: Number(page),
            limit: Number(limit),
            totalCount,
            totalPages: Math.ceil(totalCount / Number(limit)),
        },
        data: storyReports,
    };
});
const getSingleStoryReport = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const storyReport = yield prisma_1.prisma.storyReport.findUnique({
        where: {
            id,
        },
    });
    if (!storyReport) {
        throw new ApiErrors_1.default(400, "StoryReport not found");
    }
    return storyReport;
});
const updateStoryReport = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const storyReport = yield prisma_1.prisma.storyReport.update({
        where: {
            id,
        },
        data: payload,
    });
    return storyReport;
});
const deleteStoryReport = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const storyReport = yield prisma_1.prisma.storyReport.findUnique({
        where: {
            id,
        },
    });
    if (!storyReport) {
        throw new ApiErrors_1.default(400, "StoryReport not found");
    }
    yield prisma_1.prisma.storyReport.delete({
        where: {
            id,
        },
    });
    return storyReport;
});
exports.StoryReportServices = {
    createStoryReport,
    getAllStoryReports,
    getSingleStoryReport,
    updateStoryReport,
    deleteStoryReport,
};
