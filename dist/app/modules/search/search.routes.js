"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middleware/auth"));
const search_controller_1 = require("./search.controller");
const router = express_1.default.Router();
/**
 * @route   GET /api/search
 * @desc    Global search across users and services
 * @query   query (string), type (users|services), limit, page
 * @access  Private
 */
router.get("/", (0, auth_1.default)(), search_controller_1.SearchController.globalSearch);
/**
 * @route   GET /api/search/services
 * @desc    Advanced search for services with filters
 * @query   query, minPrice, maxPrice, sortBy, sortOrder, limit, page
 * @access  Public
 */
router.get("/services", search_controller_1.SearchController.searchServices);
/**
 * @route   GET /api/search/autocomplete
 * @desc    Autocomplete suggestions for search
 * @query   query (string), type (users|services), limit
 * @access  Private
 */
router.get("/autocomplete", (0, auth_1.default)(), search_controller_1.SearchController.autocomplete);
exports.SearchRoutes = router;
