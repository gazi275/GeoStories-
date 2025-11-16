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
exports.clearCacheAfterMutation = exports.clearCache = exports.cacheMiddleware = void 0;
const logger_1 = __importDefault(require("../../utils/logger"));
const redis_1 = require("../../utils/redis");
/**
 * Cache middleware for GET requests
 * @param duration - Cache duration in seconds (default: 300 = 5 minutes)
 */
const cacheMiddleware = (duration = 300) => {
    return (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
        // Only cache GET requests
        if (req.method !== "GET") {
            return next();
        }
        // Generate cache key from URL and query params
        const cacheKey = `cache:${req.originalUrl || req.url}`;
        try {
            // Check if data exists in cache
            const cachedData = yield redis_1.CacheService.get(cacheKey);
            if (cachedData) {
                logger_1.default.debug(`Cache HIT for key: ${cacheKey}`);
                return res.status(200).json(Object.assign(Object.assign({}, cachedData), { fromCache: true }));
            }
            logger_1.default.debug(`Cache MISS for key: ${cacheKey}`);
            // Store original json method
            const originalJson = res.json.bind(res);
            // Override json method to cache the response
            res.json = function (body) {
                // Cache the response
                redis_1.CacheService.set(cacheKey, body, duration).catch((error) => {
                    logger_1.default.error(`Failed to cache response for ${cacheKey}:`, error);
                });
                // Call original json method
                return originalJson(body);
            };
            next();
        }
        catch (error) {
            logger_1.default.error(`Cache middleware error for ${cacheKey}:`, error);
            // Continue without caching on error
            next();
        }
    });
};
exports.cacheMiddleware = cacheMiddleware;
/**
 * Clear cache for specific pattern
 */
const clearCache = (pattern) => {
    return (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield redis_1.CacheService.deletePattern(pattern);
            logger_1.default.info(`Cache cleared for pattern: ${pattern}`);
        }
        catch (error) {
            logger_1.default.error(`Failed to clear cache for pattern ${pattern}:`, error);
        }
        next();
    });
};
exports.clearCache = clearCache;
/**
 * Clear cache after mutation (POST, PUT, PATCH, DELETE)
 */
const clearCacheAfterMutation = (patterns) => {
    return (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
        // Store original json method
        const originalJson = res.json.bind(res);
        // Override json method to clear cache after response
        res.json = function (body) {
            // Clear cache patterns after successful mutation
            if (res.statusCode >= 200 && res.statusCode < 300) {
                patterns.forEach((pattern) => __awaiter(this, void 0, void 0, function* () {
                    try {
                        yield redis_1.CacheService.deletePattern(pattern);
                        logger_1.default.info(`Cache cleared for pattern: ${pattern}`);
                    }
                    catch (error) {
                        logger_1.default.error(`Failed to clear cache for pattern ${pattern}:`, error);
                    }
                }));
            }
            // Call original json method
            return originalJson(body);
        };
        next();
    });
};
exports.clearCacheAfterMutation = clearCacheAfterMutation;
