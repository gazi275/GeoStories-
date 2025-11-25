import { Router } from "express";
import validateRequest from "../../middleware/validateRequest";
import { userController } from "./user.controller";
import { UserValidation } from "./user.validation";
import auth from "../../middleware/auth";
import { Role } from "@prisma/client";
import { fileUploader } from "../../helper/uploadFile";
import { parseBodyMiddleware } from "../../middleware/parseBodyData";
import { cacheMiddleware, clearCacheAfterMutation } from "../../middleware/cache";

const route = Router();

  
route.post(
  "/create",
  userController.createUserController
);

route.get("/all", auth(Role.ADMIN, Role.SUPER_ADMIN), cacheMiddleware(300), userController.getAllUsersController);
route.get("/banned", auth(Role.ADMIN, Role.SUPER_ADMIN), cacheMiddleware(300), userController.getBannedUsersController);

route.patch(
  "/change-password",
  auth(),
  validateRequest(UserValidation.changePasswordValidation),
  clearCacheAfterMutation(["cache:*/api/v1/users/me*", "cache:*/api/v1/users/*"]),
  userController.changePasswordController
);

route.patch(
  "/me",
  auth(),
  fileUploader.uploadProfileImage,
  parseBodyMiddleware,
  clearCacheAfterMutation(["cache:*/api/v1/users/me*", "cache:*/api/v1/users/*"]),
  userController.updateUserController
);
route.delete("delete-me", auth(), clearCacheAfterMutation(["cache:*/api/v1/users/*"]), userController.deleteMeController);
route.get("/me", auth(), cacheMiddleware(300), userController.getMyProfileController); // 5 minutes cache
route.get("/:id", auth(), cacheMiddleware(600), userController.getUserByIdController); // 10 minutes cache

// Admin routes
route.patch(
  "/ban/:id",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  clearCacheAfterMutation(["cache:*/api/v1/users/*"]),
  userController.toggleUserBanController
);
route.delete("/:id", auth(Role.ADMIN), clearCacheAfterMutation(["cache:*/api/v1/users/*"]), userController.deleteUserController);


export const userRoutes = route;
  