"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.swaggerUiOptions = exports.swaggerSpec = void 0;
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "My Express API",
            version: "1.0.0",
        },
        servers: [
            {
                url: `http://localhost:${process.env.PORT || 3000}/api/v1`,
            },
            {
                url: `${process.env.PROD_SERVER_URL}`,
            },
        ],
    },
    apis: ["./src/app/**/*.ts"],
};
exports.swaggerSpec = (0, swagger_jsdoc_1.default)(options);
// Optional config for UI
exports.swaggerUiOptions = {
    explorer: false,
};
