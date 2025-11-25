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
exports.StoryReportControllers = void 0;
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../middleware/sendResponse"));
const storyReport_service_1 = require("./storyReport.service");
const createStoryReport = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = req.user.id;
    const storyReport = yield storyReport_service_1.StoryReportServices.createStoryReport(userId, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "Story reported successfully",
        data: storyReport,
    });
}));
const getAllStoryReports = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const storyReports = yield storyReport_service_1.StoryReportServices.getAllStoryReports(req.query);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "StoryReports retrieved successfully",
        data: storyReports,
    });
}));
const getSingleStoryReport = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const storyReport = yield storyReport_service_1.StoryReportServices.getSingleStoryReport(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "StoryReport retrieved successfully",
        data: storyReport,
    });
}));
const updateStoryReport = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const storyReport = yield storyReport_service_1.StoryReportServices.updateStoryReport(req.params.id, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "StoryReport updated successfully",
        data: storyReport,
    });
}));
const deleteStoryReport = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const storyReport = yield storyReport_service_1.StoryReportServices.deleteStoryReport(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "StoryReport deleted successfully",
        data: storyReport,
    });
}));
exports.StoryReportControllers = {
    createStoryReport,
    getAllStoryReports,
    getSingleStoryReport,
    updateStoryReport,
    deleteStoryReport,
};
