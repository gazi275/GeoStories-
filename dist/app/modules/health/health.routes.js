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
exports.healthRouter = void 0;
const express_1 = require("express");
const config_1 = __importDefault(require("../../../config"));
const prisma_1 = require("../../../utils/prisma");
const router = (0, express_1.Router)();
/**
 * Basic health check endpoint
 * GET /health
 */
router.get("/health", (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Check database connectivity (MongoDB)
        yield prisma_1.prisma.$runCommandRaw({ ping: 1 });
        res.status(200).json({
            success: true,
            message: "Server is healthy",
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            environment: config_1.default.NODE_ENV,
        });
    }
    catch (error) {
        res.status(503).json({
            success: false,
            message: "Server is unhealthy",
            error: error instanceof Error ? error.message : "Unknown error",
            timestamp: new Date().toISOString(),
        });
    }
}));
/**
 * Detailed health check endpoint
 * GET /health/detailed
 */
router.get("/health/detailed", (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const checks = {
        server: {
            status: "healthy",
            uptime: process.uptime(),
            memory: process.memoryUsage(),
            cpu: process.cpuUsage(),
        },
        database: {
            status: "unknown",
            connected: false,
        },
    };
    // Check database
    try {
        yield prisma_1.prisma.$runCommandRaw({ ping: 1 });
        checks.database.status = "healthy";
        checks.database.connected = true;
    }
    catch (error) {
        checks.database.status = "unhealthy";
        checks.database.error =
            error instanceof Error ? error.message : "Unknown error";
    }
    const isHealthy = checks.database.status === "healthy";
    res.status(isHealthy ? 200 : 503).json({
        success: isHealthy,
        timestamp: new Date().toISOString(),
        environment: config_1.default.NODE_ENV,
        checks,
    });
}));
/**
 * Liveness probe for Kubernetes/Docker
 * GET /health/liveness
 */
router.get("/health/liveness", (_req, res) => {
    res.status(200).json({
        success: true,
        alive: true,
        timestamp: new Date().toISOString(),
    });
});
/**
 * Readiness probe for Kubernetes/Docker
 * GET /health/readiness
 */
router.get("/health/readiness", (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield prisma_1.prisma.$runCommandRaw({ ping: 1 });
        res.status(200).json({
            success: true,
            ready: true,
            timestamp: new Date().toISOString(),
        });
    }
    catch (error) {
        res.status(503).json({
            success: false,
            ready: false,
            error: error instanceof Error ? error.message : "Unknown error",
            timestamp: new Date().toISOString(),
        });
    }
}));
exports.healthRouter = router;
