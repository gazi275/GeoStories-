"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.corsOptions = exports.myCache = void 0;
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const fs_1 = __importDefault(require("fs"));
const http_status_codes_1 = require("http-status-codes");
const mongodb_1 = require("mongodb");
const morgan_1 = __importDefault(require("morgan"));
const node_cache_1 = __importDefault(require("node-cache"));
const path_1 = __importDefault(require("path"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const globalErrorHandler_1 = __importDefault(require("./app/middleware/globalErrorHandler"));
const security_1 = require("./app/middleware/security");
const health_routes_1 = require("./app/modules/health/health.routes");
const route_1 = __importDefault(require("./app/route/route"));
const config_1 = __importDefault(require("./config"));
const swaggerConfig_1 = require("./config/swaggerConfig");
const logger_1 = __importStar(require("./utils/logger"));
exports.myCache = new node_cache_1.default({ stdTTL: 300 });
const app = (0, express_1.default)();
// Trust proxy for rate limiting behind reverse proxy
app.set("trust proxy", 1);
exports.corsOptions = {
    origin: config_1.default.isProduction
        ? [process.env.CLIENT_URL || "https://yourdomain.com"]
        : ["http://localhost:3000", "http://localhost:5173", "*"],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
};
// Apply security middleware
(0, security_1.applySecurityMiddleware)(app);
// Request logging with Morgan + Winston
app.use((0, morgan_1.default)("combined", { stream: logger_1.morganStream }));
// Body parsers
app.use(express_1.default.json({ limit: "10mb" }));
app.use(express_1.default.urlencoded({ extended: true, limit: "10mb" }));
app.use((0, cors_1.default)(exports.corsOptions));
app.get("/", (req, res) => {
    res.json({
        success: true,
        title: `${process.env.CLIENT_NAME} API`,
        message: "Hello World!",
    });
});
const uploadPath = path_1.default.join(__dirname, "..", "uploads");
// Ensure uploads folder exists
if (!fs_1.default.existsSync(uploadPath)) {
    fs_1.default.mkdirSync(uploadPath, { recursive: true });
    console.log("Uploads folder created successfully!");
}
app.use("/uploads", express_1.default.static(uploadPath));
const connectDB = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const conn = yield new mongodb_1.MongoClient(config_1.default.DATABASE_URL).connect();
        logger_1.default.info("✅ MongoDB Connected Successfully");
    }
    catch (error) {
        logger_1.default.error("❌ MongoDB Connection Error:", error === null || error === void 0 ? void 0 : error.message);
        throw error;
    }
});
connectDB();
// Health check routes
app.use(health_routes_1.healthRouter);
// API routes
app.use("/api/v1", route_1.default);
// API Documentation
app.use("/api-docs", swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swaggerConfig_1.swaggerSpec, swaggerConfig_1.swaggerUiOptions));
// Global error handler
app.use(globalErrorHandler_1.default);
app.use((req, res, next) => {
    res.status(http_status_codes_1.StatusCodes.NOT_FOUND).json({
        success: false,
        message: "API NOT FOUND!",
        error: {
            path: req.originalUrl,
            message: "Your requested path is not found!",
        },
    });
});
exports.default = app;
