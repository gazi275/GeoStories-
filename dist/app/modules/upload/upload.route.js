"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadRoutes = void 0;
const express_1 = __importDefault(require("express"));
const multer_1 = require("../../../utils/multer");
const upload_controller_1 = require("./upload.controller");
const router = express_1.default.Router();
router.post("/multiple/images", multer_1.upload.array("images", 30), upload_controller_1.UploadControllers.uploadImages);
exports.UploadRoutes = router;
