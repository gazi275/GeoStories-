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
exports.disconnectRedis = exports.CacheService = exports.redis = void 0;
const ioredis_1 = __importDefault(require("ioredis"));
const config_1 = __importDefault(require("../config"));
const logger_1 = __importDefault(require("./logger"));
class RedisClient {
    constructor() {
        this.client = new ioredis_1.default({
            host: config_1.default.REDIS_HOST || "127.0.0.1",
            port: config_1.default.REDIS_PORT || 6379,
            retryStrategy: (times) => Math.min(times * 50, 2000),
            maxRetriesPerRequest: 3,
        });
        this.client.on("connect", () => {
            logger_1.default.info("✅ Redis connected successfully (Local)");
        });
        this.client.on("error", (error) => {
            logger_1.default.error("❌ Redis connection error:", error);
        });
        this.client.on("reconnecting", () => {
            logger_1.default.info("🔄 Redis reconnecting...");
        });
    }
    static getInstance() {
        if (!RedisClient.instance) {
            const redisClient = new RedisClient();
            RedisClient.instance = redisClient.client;
        }
        return RedisClient.instance;
    }
    static disconnect() {
        return __awaiter(this, void 0, void 0, function* () {
            if (RedisClient.instance) {
                yield RedisClient.instance.quit();
                logger_1.default.info("✅ Redis disconnected");
            }
        });
    }
}
RedisClient.instance = null;
exports.redis = RedisClient.getInstance();
// Cache helper functions
class CacheService {
    static get(key) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const data = yield exports.redis.get(key);
                return data ? JSON.parse(data) : null;
            }
            catch (error) {
                logger_1.default.error(`Cache get error for key ${key}:`, error);
                return null;
            }
        });
    }
    static set(key_1, value_1) {
        return __awaiter(this, arguments, void 0, function* (key, value, ttl = 300) {
            try {
                yield exports.redis.setex(key, ttl, JSON.stringify(value));
                return true;
            }
            catch (error) {
                logger_1.default.error(`Cache set error for key ${key}:`, error);
                return false;
            }
        });
    }
    static delete(key) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield exports.redis.del(key);
                return true;
            }
            catch (error) {
                logger_1.default.error(`Cache delete error for key ${key}:`, error);
                return false;
            }
        });
    }
    static deletePattern(pattern) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const keys = yield exports.redis.keys(pattern);
                if (keys.length > 0) {
                    return yield exports.redis.del(...keys);
                }
                return 0;
            }
            catch (error) {
                logger_1.default.error(`Cache delete pattern error for ${pattern}:`, error);
                return 0;
            }
        });
    }
    static exists(key) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const result = yield exports.redis.exists(key);
                return result === 1;
            }
            catch (error) {
                logger_1.default.error(`Cache exists check error for key ${key}:`, error);
                return false;
            }
        });
    }
    static ttl(key) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield exports.redis.ttl(key);
            }
            catch (error) {
                logger_1.default.error(`Cache TTL error for key ${key}:`, error);
                return -1;
            }
        });
    }
    static hset(key, field, value) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield exports.redis.hset(key, field, JSON.stringify(value));
                return true;
            }
            catch (error) {
                logger_1.default.error(`Cache hset error for key ${key}:`, error);
                return false;
            }
        });
    }
    static hget(key, field) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const data = yield exports.redis.hget(key, field);
                return data ? JSON.parse(data) : null;
            }
            catch (error) {
                logger_1.default.error(`Cache hget error for key ${key}:`, error);
                return null;
            }
        });
    }
    static incr(key) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield exports.redis.incr(key);
            }
            catch (error) {
                logger_1.default.error(`Cache incr error for key ${key}:`, error);
                return 0;
            }
        });
    }
    static decr(key) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield exports.redis.decr(key);
            }
            catch (error) {
                logger_1.default.error(`Cache decr error for key ${key}:`, error);
                return 0;
            }
        });
    }
}
exports.CacheService = CacheService;
exports.disconnectRedis = RedisClient.disconnect;
