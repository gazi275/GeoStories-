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
exports.CommentReportControllers = void 0;
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../middleware/sendResponse"));
const commentReport_service_1 = require("./commentReport.service");
const http_status_codes_1 = require("http-status-codes");
const createCommentReport = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id: userId } = req.user;
    const commentReport = yield commentReport_service_1.CommentReportServices.createCommentReport(userId, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.CREATED,
        success: true,
        message: "Comment reported successfully",
        data: commentReport,
    });
}));
const getAllCommentReports = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const commentReports = yield commentReport_service_1.CommentReportServices.getAllCommentReports(req.query);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Comment reports retrieved successfully",
        data: commentReports,
    });
}));
const getSingleCommentReport = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const commentReport = yield commentReport_service_1.CommentReportServices.getSingleCommentReport(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Comment report retrieved successfully",
        data: commentReport,
    });
}));
const deleteCommentReport = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const commentReport = yield commentReport_service_1.CommentReportServices.deleteCommentReport(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Comment report deleted successfully",
        data: commentReport,
    });
}));
const deleteReportedComment = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield commentReport_service_1.CommentReportServices.deleteReportedComment(req.params.commentId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Reported comment deleted successfully",
        data: result,
    });
}));
exports.CommentReportControllers = {
    createCommentReport,
    getAllCommentReports,
    getSingleCommentReport,
    deleteCommentReport,
    deleteReportedComment,
};
