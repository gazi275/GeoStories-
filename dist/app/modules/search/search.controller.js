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
exports.SearchController = void 0;
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const logger_1 = __importDefault(require("../../../utils/logger"));
const prisma_1 = require("../../../utils/prisma");
const sendResponse_1 = __importDefault(require("../../middleware/sendResponse"));
/**
 * Global search across multiple collections
 */
const globalSearch = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { query, type, limit = 10, page = 1 } = req.query;
    if (!query || typeof query !== "string") {
        return (0, sendResponse_1.default)(res, {
            statusCode: 400,
            success: false,
            message: "Search query is required",
        });
    }
    const searchQuery = query.toLowerCase();
    const limitNum = Number(limit);
    const skip = (Number(page) - 1) * limitNum;
    let results = {
        users: [],
        services: [],
        total: 0,
    };
    try {
        // Search Users (if type is not specified or type is 'users')
        if (!type || type === "users") {
            const users = yield prisma_1.prisma.user.findMany({
                where: {
                    OR: [
                        {
                            name: {
                                contains: searchQuery,
                                mode: "insensitive",
                            },
                        },
                        {
                            email: {
                                contains: searchQuery,
                                mode: "insensitive",
                            },
                        },
                    ],
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    image: true,
                    status: true,
                },
                take: limitNum,
                skip: skip,
            });
            results.users = users;
        }
        // Search Services (if type is not specified or type is 'services')
        if (!type || type === "services") {
            const services = yield prisma_1.prisma.service.findMany({
                where: {
                    OR: [
                        {
                            name: {
                                contains: searchQuery,
                                mode: "insensitive",
                            },
                        },
                        {
                            description: {
                                contains: searchQuery,
                                mode: "insensitive",
                            },
                        },
                    ],
                },
                select: {
                    id: true,
                    name: true,
                    description: true,
                    price: true,
                    image: true,
                },
                take: limitNum,
                skip: skip,
            });
            results.services = services;
        }
        // Calculate total
        results.total = results.users.length + results.services.length;
        logger_1.default.info(`Search query: "${query}" - Found ${results.total} results`);
        (0, sendResponse_1.default)(res, {
            statusCode: 200,
            success: true,
            message: "Search results fetched successfully",
            data: results,
            meta: {
                page: Number(page),
                limit: limitNum,
                total: results.total,
            },
        });
    }
    catch (error) {
        logger_1.default.error("Error in global search:", error);
        (0, sendResponse_1.default)(res, {
            statusCode: 500,
            success: false,
            message: "Error performing search",
        });
    }
}));
/**
 * Search services with filters and sorting
 */
const searchServices = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { query, minPrice, maxPrice, sortBy = "createdAt", sortOrder = "desc", limit = 10, page = 1, } = req.query;
    const limitNum = Number(limit);
    const skip = (Number(page) - 1) * limitNum;
    const where = {};
    // Text search
    if (query && typeof query === "string") {
        where.OR = [
            {
                name: {
                    contains: query,
                    mode: "insensitive",
                },
            },
            {
                description: {
                    contains: query,
                    mode: "insensitive",
                },
            },
        ];
    }
    // Price range filter
    if (minPrice || maxPrice) {
        where.price = {};
        if (minPrice)
            where.price.gte = Number(minPrice);
        if (maxPrice)
            where.price.lte = Number(maxPrice);
    }
    const [services, total] = yield Promise.all([
        prisma_1.prisma.service.findMany({
            where,
            include: {
                Review: {
                    select: {
                        rating: true,
                    },
                },
            },
            orderBy: {
                [sortBy]: sortOrder === "asc" ? "asc" : "desc",
            },
            take: limitNum,
            skip: skip,
        }),
        prisma_1.prisma.service.count({ where }),
    ]);
    // Calculate average ratings
    const servicesWithRatings = services.map((service) => {
        const avgRating = service.Review.length > 0
            ? service.Review.reduce((sum, r) => sum + r.rating, 0) /
                service.Review.length
            : 0;
        return Object.assign(Object.assign({}, service), { averageRating: Number(avgRating.toFixed(1)), reviewCount: service.Review.length, Review: undefined });
    });
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "Services fetched successfully",
        data: servicesWithRatings,
        meta: {
            page: Number(page),
            limit: limitNum,
            total,
            totalPage: Math.ceil(total / limitNum),
        },
    });
}));
/**
 * Autocomplete suggestions for search
 */
const autocomplete = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { query, type = "services", limit = 5 } = req.query;
    if (!query || typeof query !== "string" || query.length < 2) {
        return (0, sendResponse_1.default)(res, {
            statusCode: 400,
            success: false,
            message: "Query must be at least 2 characters",
        });
    }
    const searchQuery = query.toLowerCase();
    let suggestions = [];
    if (type === "services") {
        const services = yield prisma_1.prisma.service.findMany({
            where: {
                name: {
                    contains: searchQuery,
                    mode: "insensitive",
                },
            },
            select: {
                id: true,
                name: true,
            },
            take: Number(limit),
        });
        suggestions = services.map((s) => ({
            id: s.id,
            label: s.name,
            type: "service",
        }));
    }
    else if (type === "users") {
        const users = yield prisma_1.prisma.user.findMany({
            where: {
                OR: [
                    {
                        name: {
                            contains: searchQuery,
                            mode: "insensitive",
                        },
                    },
                    {
                        email: {
                            contains: searchQuery,
                            mode: "insensitive",
                        },
                    },
                ],
            },
            select: {
                id: true,
                name: true,
                email: true,
            },
            take: Number(limit),
        });
        suggestions = users.map((u) => ({
            id: u.id,
            label: u.name || u.email,
            type: "user",
        }));
    }
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "Autocomplete suggestions fetched successfully",
        data: suggestions,
    });
}));
exports.SearchController = {
    globalSearch,
    searchServices,
    autocomplete,
};
