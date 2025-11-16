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
exports.updateFileMetadata = exports.removeFileFromSpaces = exports.uploadFileForDownload = exports.uploadImageToSpaces = void 0;
const aws_sdk_1 = __importDefault(require("aws-sdk"));
const http_status_1 = __importDefault(require("http-status"));
const uuid_1 = require("uuid");
const ApiErrors_1 = __importDefault(require("../app/error/ApiErrors"));
const config_1 = __importDefault(require("../config"));
// Configure AWS SDK
const spacesEndpoint = new aws_sdk_1.default.Endpoint(config_1.default.DO_SPACE_ENDPOINT); // Just the endpoint, no https://
const s3 = new aws_sdk_1.default.S3({
    endpoint: spacesEndpoint,
    accessKeyId: config_1.default.DO_SPACE_ACCESS_KEY,
    secretAccessKey: config_1.default.DO_SPACE_SECRET_KEY,
    s3ForcePathStyle: false, // Use virtual-hosted-style URLs
    signatureVersion: "v4",
    sslEnabled: true, // Force SSL/HTTPS
    region: "us-east-1", // Required for AWS SDK, but endpoint overrides this
});
// Helper function to get MIME type from file extension
const getMimeType = (filename) => {
    const ext = filename.toLowerCase().split(".").pop();
    const mimeTypes = {
        jpg: "image/jpeg",
        jpeg: "image/jpeg",
        png: "image/png",
        gif: "image/gif",
        webp: "image/webp",
        svg: "image/svg+xml",
        pdf: "application/pdf",
        txt: "text/plain",
        doc: "application/msword",
        docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        xls: "application/vnd.ms-excel",
        xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        mp4: "video/mp4",
        mp3: "audio/mpeg",
    };
    return mimeTypes[ext || ""] || "application/octet-stream";
};
const uploadImageToSpaces = (file) => __awaiter(void 0, void 0, void 0, function* () {
    const fileKey = `${(0, uuid_1.v4)()}-${file.originalname}`; // Generate a unique file name
    if (!config_1.default.DO_SPACE_BUCKET) {
        throw new Error("DigitalOcean Spaces bucket name is not configured.");
    }
    const params = {
        Bucket: config_1.default.DO_SPACE_BUCKET, // Name of your DigitalOcean Space
        Key: fileKey, // File name in the Space
        Body: file.buffer, // File content
        ACL: "public-read", // Make the file publicly readable
        ContentType: file.mimetype || getMimeType(file.originalname), // Set proper MIME type
        ContentDisposition: "inline", // Force inline display instead of download
        CacheControl: "public, max-age=31536000", // Optional: Set cache control for better performance
        Metadata: {
            "original-name": file.originalname,
            "upload-date": new Date().toISOString(),
        },
    };
    try {
        const data = yield s3.upload(params).promise();
        if (!data.Location.startsWith("https://")) {
            if (data.Location.startsWith("http://")) {
                data.Location = data.Location.replace("http://", "https://");
            }
            else {
                data.Location = `https://${data.Location}`;
            }
        }
        return data.Location; // The public URL of the uploaded file
    }
    catch (error) {
        console.error("Error uploading image to DigitalOcean Spaces:", error);
        throw new Error("Failed to upload image.");
    }
});
exports.uploadImageToSpaces = uploadImageToSpaces;
// Alternative function for files that should be downloaded (like documents)
const uploadFileForDownload = (file) => __awaiter(void 0, void 0, void 0, function* () {
    const fileKey = `${(0, uuid_1.v4)()}-${file.originalname}`;
    if (!config_1.default.DO_SPACE_BUCKET) {
        throw new Error("DigitalOcean Spaces bucket name is not configured.");
    }
    const params = {
        Bucket: config_1.default.DO_SPACE_BUCKET,
        Key: fileKey,
        Body: file.buffer,
        ACL: "public-read",
        ContentType: file.mimetype || getMimeType(file.originalname),
        ContentDisposition: `attachment; filename="${file.originalname}"`, // Force download
        Metadata: {
            "original-name": file.originalname,
            "upload-date": new Date().toISOString(),
        },
    };
    try {
        const data = yield s3.upload(params).promise();
        return data.Location;
    }
    catch (error) {
        console.error("Error uploading file to DigitalOcean Spaces:", error);
        throw new Error("Failed to upload file.");
    }
});
exports.uploadFileForDownload = uploadFileForDownload;
const removeFileFromSpaces = (fileUrl) => __awaiter(void 0, void 0, void 0, function* () {
    // Extract the key (filename) from the file URL
    const urlParts = fileUrl.split("/");
    const fileKey = decodeURIComponent(urlParts[urlParts.length - 1]);
    if (!config_1.default.DO_SPACE_BUCKET) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "DigitalOcean Spaces bucket name is not configured.");
    }
    const params = {
        Bucket: config_1.default.DO_SPACE_BUCKET, // Name of your DigitalOcean Space
        Key: fileKey, // File name in the Space
    };
    try {
        yield s3.deleteObject(params).promise();
        console.log(`File ${fileKey} deleted successfully from DigitalOcean Spaces.`);
    }
    catch (error) {
        console.error("Error deleting file from DigitalOcean Spaces:", error);
        throw new Error("Failed to delete file.");
    }
});
exports.removeFileFromSpaces = removeFileFromSpaces;
// Utility function to update existing file metadata (if needed)
const updateFileMetadata = (fileUrl_1, ...args_1) => __awaiter(void 0, [fileUrl_1, ...args_1], void 0, function* (fileUrl, contentDisposition = "inline") {
    const urlParts = fileUrl.split("/");
    const fileKey = decodeURIComponent(urlParts[urlParts.length - 1]);
    if (!config_1.default.DO_SPACE_BUCKET) {
        throw new Error("DigitalOcean Spaces bucket name is not configured.");
    }
    try {
        // First get the existing object
        const getParams = {
            Bucket: config_1.default.DO_SPACE_BUCKET,
            Key: fileKey,
        };
        const existingObject = yield s3.getObject(getParams).promise();
        // Copy the object with new metadata
        const copyParams = {
            Bucket: config_1.default.DO_SPACE_BUCKET,
            Key: fileKey,
            CopySource: `${config_1.default.DO_SPACE_BUCKET}/${fileKey}`,
            ACL: "public-read",
            ContentType: existingObject.ContentType,
            ContentDisposition: contentDisposition,
            MetadataDirective: "REPLACE",
            Metadata: existingObject.Metadata || {},
        };
        yield s3.copyObject(copyParams).promise();
        console.log(`File ${fileKey} metadata updated successfully.`);
    }
    catch (error) {
        console.error("Error updating file metadata:", error);
        throw new Error("Failed to update file metadata.");
    }
});
exports.updateFileMetadata = updateFileMetadata;
