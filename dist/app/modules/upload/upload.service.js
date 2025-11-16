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
exports.UploadServices = void 0;
const uploadImage_1 = require("../../../utils/uploadImage");
const uploadImages = (req) => __awaiter(void 0, void 0, void 0, function* () {
    const files = req.files;
    if (!files || files.length === 0) {
        throw new Error("No files uploaded");
    }
    const imageUrls = yield Promise.all(files.map((file) => __awaiter(void 0, void 0, void 0, function* () {
        // if (!file.mimetype.startsWith("image/")) {
        //   throw new ApiError(400, "File is not an image")
        // }
        const imageUrl = yield (0, uploadImage_1.uploadImageToSpaces)(file);
        return imageUrl;
    })));
    return imageUrls;
});
exports.UploadServices = {
    uploadImages,
};
