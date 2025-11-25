"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRoutes = void 0;
const express_1 = require("express");
const validateRequest_1 = __importDefault(require("../../middleware/validateRequest"));
const user_controller_1 = require("./user.controller");
const user_validation_1 = require("./user.validation");
const auth_1 = __importDefault(require("../../middleware/auth"));
const client_1 = require("@prisma/client");
const uploadFile_1 = require("../../helper/uploadFile");
const parseBodyData_1 = require("../../middleware/parseBodyData");
const cache_1 = require("../../middleware/cache");
const route = (0, express_1.Router)();
route.post("/create", user_controller_1.userController.createUserController);
route.get("/all", (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), (0, cache_1.cacheMiddleware)(300), user_controller_1.userController.getAllUsersController);
route.patch("/change-password", (0, auth_1.default)(), (0, validateRequest_1.default)(user_validation_1.UserValidation.changePasswordValidation), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/users/me*", "cache:*/api/v1/users/*"]), user_controller_1.userController.changePasswordController);
route.patch("/me", (0, auth_1.default)(), uploadFile_1.fileUploader.uploadProfileImage, parseBodyData_1.parseBodyMiddleware, (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/users/me*", "cache:*/api/v1/users/*"]), user_controller_1.userController.updateUserController);
route.delete("delete-me", (0, auth_1.default)(), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/users/*"]), user_controller_1.userController.deleteMeController);
route.get("/me", (0, auth_1.default)(), (0, cache_1.cacheMiddleware)(300), user_controller_1.userController.getMyProfileController); // 5 minutes cache
route.get("/:id", (0, auth_1.default)(), (0, cache_1.cacheMiddleware)(600), user_controller_1.userController.getUserByIdController); // 10 minutes cache
// Admin routes
route.patch("/ban/:id", (0, auth_1.default)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/users/*"]), user_controller_1.userController.toggleUserBanController);
route.delete("/:id", (0, auth_1.default)(client_1.Role.ADMIN), (0, cache_1.clearCacheAfterMutation)(["cache:*/api/v1/users/*"]), user_controller_1.userController.deleteUserController);
exports.userRoutes = route;
