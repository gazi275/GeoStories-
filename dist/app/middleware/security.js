"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.applyCorsMiddleware = exports.applySecurityMiddleware = void 0;
const compression_1 = __importDefault(require("compression"));
const express_mongo_sanitize_1 = __importDefault(require("express-mongo-sanitize"));
const express_rate_limit_1 = require("express-rate-limit");
const helmet_1 = __importDefault(require("helmet"));
const hpp_1 = __importDefault(require("hpp"));
const config_1 = __importDefault(require("../../config"));
/**
 * Apply security middleware to Express app
 */
const applySecurityMiddleware = (app) => {
    // Set security HTTP headers
    app.use((0, helmet_1.default)({
        contentSecurityPolicy: config_1.default.isProduction ? undefined : false,
        crossOriginEmbedderPolicy: false,
    }));
    // Gzip compression
    app.use((0, compression_1.default)({
        level: 6,
        threshold: 100 * 1024, // Only compress responses > 100KB
        filter: (req, res) => {
            if (req.headers["x-no-compression"]) {
                return false;
            }
            return compression_1.default.filter(req, res);
        },
    }));
    // Rate limiting
    const limiter = (0, express_rate_limit_1.rateLimit)({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: config_1.default.isProduction ? 100 : 1000, // Limit each IP to 100 requests per windowMs in production
        message: "Too many requests from this IP, please try again later.",
        standardHeaders: true,
        legacyHeaders: false,
    });
    app.use("/api", limiter);
    // Sanitize data to prevent NoSQL injection
    app.use((0, express_mongo_sanitize_1.default)({
        replaceWith: "_",
        onSanitize: ({ req, key }) => {
            console.warn(`Sanitized key: ${key} in request`);
        },
    }));
    // Prevent HTTP Parameter Pollution
    app.use((0, hpp_1.default)());
};
exports.applySecurityMiddleware = applySecurityMiddleware;
/**
 * Apply CORS middleware
 */
const applyCorsMiddleware = (app) => {
    // CORS is already configured in app.ts
    // You can enhance it here if needed
};
exports.applyCorsMiddleware = applyCorsMiddleware;
