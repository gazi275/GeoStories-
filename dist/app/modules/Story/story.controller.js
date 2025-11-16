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
exports.StoryControllers = void 0;
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../middleware/sendResponse"));
const story_service_1 = require("./story.service");
const http_status_codes_1 = require("http-status-codes");
const createStory = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id; // Optional for anonymous stories
    const story = yield story_service_1.StoryServices.createStory(req.body, userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.CREATED,
        success: true,
        message: "Story created successfully",
        data: story,
    });
}));
const getAllStorys = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id; // Optional
    const stories = yield story_service_1.StoryServices.getAllStorys(req.query, userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Stories retrieved successfully",
        data: stories,
    });
}));
const getSingleStory = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id; // Optional
    const story = yield story_service_1.StoryServices.getSingleStory(req.params.id, userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Story retrieved successfully",
        data: story,
    });
}));
const updateStory = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const story = yield story_service_1.StoryServices.updateStory(req.params.id, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Story updated successfully",
        data: story,
    });
}));
const deleteStory = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const story = yield story_service_1.StoryServices.deleteStory(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Story deleted successfully",
        data: story,
    });
}));
const getMyStories = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id: userId } = req.user;
    const stories = yield story_service_1.StoryServices.getMyStories(userId, req.query);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "My stories retrieved successfully",
        data: stories,
    });
}));
const saveStory = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id: userId } = req.user;
    const { storyId } = req.body;
    const result = yield story_service_1.StoryServices.saveStory(userId, storyId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.CREATED,
        success: true,
        message: "Story saved successfully",
        data: result,
    });
}));
const unsaveStory = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id: userId } = req.user;
    const { storyId } = req.body;
    const result = yield story_service_1.StoryServices.unsaveStory(userId, storyId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Story unsaved successfully",
        data: result,
    });
}));
const getSavedStories = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id: userId } = req.user;
    const stories = yield story_service_1.StoryServices.getSavedStories(userId, req.query);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Saved stories retrieved successfully",
        data: stories,
    });
}));
const approveStory = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id: adminId } = req.user;
    const { id: storyId } = req.params;
    const story = yield story_service_1.StoryServices.approveStory(storyId, adminId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Story approved successfully",
        data: story,
    });
}));
const rejectStory = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id: adminId } = req.user;
    const { id: storyId } = req.params;
    const story = yield story_service_1.StoryServices.rejectStory(storyId, adminId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Story rejected successfully",
        data: story,
    });
}));
const publishStory = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id: storyId } = req.params;
    const story = yield story_service_1.StoryServices.publishStory(storyId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Story published successfully",
        data: story,
    });
}));
const unpublishStory = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id: storyId } = req.params;
    const story = yield story_service_1.StoryServices.unpublishStory(storyId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Story unpublished successfully",
        data: story,
    });
}));
exports.StoryControllers = {
    createStory,
    getAllStorys,
    getSingleStory,
    updateStory,
    deleteStory,
    getMyStories,
    saveStory,
    unsaveStory,
    getSavedStories,
    approveStory,
    rejectStory,
    publishStory,
    unpublishStory,
};
