"use strict";
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.morganStream = void 0;
const winston_1 = __importDefault(require("winston"));
const config_1 = __importDefault(require("../config"));
const { combine, timestamp, printf, colorize, errors } = winston_1.default.format;
// Custom log format
const logFormat = printf((_a) => {
    var { level, message, timestamp, stack } = _a, metadata = __rest(_a, ["level", "message", "timestamp", "stack"]);
    let msg = `${timestamp} [${level}]: ${message}`;
    // Add metadata if present
    if (Object.keys(metadata).length > 0) {
        msg += ` ${JSON.stringify(metadata)}`;
    }
    // Add stack trace for errors
    if (stack) {
        msg += `\n${stack}`;
    }
    return msg;
});
// Create logger instance
const logger = winston_1.default.createLogger({
    level: config_1.default.isDevelopment ? "debug" : "info",
    format: combine(errors({ stack: true }), timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), config_1.default.isDevelopment ? colorize() : winston_1.default.format.uncolorize(), logFormat),
    transports: [
        // Console transport
        new winston_1.default.transports.Console({
            stderrLevels: ["error"],
        }),
        // File transport for errors
        new winston_1.default.transports.File({
            filename: "logs/error.log",
            level: "error",
            maxsize: 5242880, // 5MB
            maxFiles: 5,
        }),
        // File transport for all logs
        new winston_1.default.transports.File({
            filename: "logs/combined.log",
            maxsize: 5242880, // 5MB
            maxFiles: 5,
        }),
    ],
    exceptionHandlers: [
        new winston_1.default.transports.File({ filename: "logs/exceptions.log" }),
    ],
    rejectionHandlers: [
        new winston_1.default.transports.File({ filename: "logs/rejections.log" }),
    ],
});
// Create a stream object for Morgan
exports.morganStream = {
    write: (message) => {
        logger.info(message.trim());
    },
};
exports.default = logger;
