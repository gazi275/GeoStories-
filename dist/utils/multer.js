"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadVideo = exports.uploadMiddleware = exports.uploadSingle = exports.upload = void 0;
const multer_1 = __importDefault(require("multer"));
// Configure Multer to store files in memory
exports.upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(), // Store the file buffer in memory
    limits: { fileSize: 50 * 1024 * 1024 }, // Limit file size to 5 MB
});
exports.uploadSingle = exports.upload.single("image");
exports.uploadMiddleware = exports.upload.fields([
    { name: "invoice", maxCount: 1 }, // Single invoice field
    { name: "image", maxCount: 1 }, // Single image field
]);
exports.uploadVideo = exports.upload.single("video");
