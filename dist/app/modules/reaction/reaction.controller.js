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
exports.ReactionControllers = void 0;
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../middleware/sendResponse"));
const reaction_service_1 = require("./reaction.service");
const http_status_codes_1 = require("http-status-codes");
const reactToStory = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id: userId } = req.user;
    const { storyId, type } = req.body;
    const reaction = yield reaction_service_1.ReactionServices.createOrUpdateStoryReaction(userId, storyId, type);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Reacted to story successfully",
        data: reaction,
    });
}));
const removeStoryReaction = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id: userId } = req.user;
    const { storyId } = req.body;
    const result = yield reaction_service_1.ReactionServices.removeStoryReaction(userId, storyId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Reaction removed successfully",
        data: result,
    });
}));
const reactToComment = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id: userId } = req.user;
    const { commentId, type } = req.body;
    const reaction = yield reaction_service_1.ReactionServices.createOrUpdateCommentReaction(userId, commentId, type);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Reacted to comment successfully",
        data: reaction,
    });
}));
const removeCommentReaction = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id: userId } = req.user;
    const { commentId } = req.body;
    const result = yield reaction_service_1.ReactionServices.removeCommentReaction(userId, commentId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Reaction removed successfully",
        data: result,
    });
}));
const reactToReply = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id: userId } = req.user;
    const { replyId, type } = req.body;
    const reaction = yield reaction_service_1.ReactionServices.createOrUpdateReplyReaction(userId, replyId, type);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Reacted to reply successfully",
        data: reaction,
    });
}));
const removeReplyReaction = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id: userId } = req.user;
    const { replyId } = req.body;
    const result = yield reaction_service_1.ReactionServices.removeReplyReaction(userId, replyId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_codes_1.StatusCodes.OK,
        success: true,
        message: "Reaction removed successfully",
        data: result,
    });
}));
exports.ReactionControllers = {
    reactToStory,
    removeStoryReaction,
    reactToComment,
    removeCommentReaction,
    reactToReply,
    removeReplyReaction,
};
