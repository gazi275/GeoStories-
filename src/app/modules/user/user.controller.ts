import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import { userServices } from "./user.service";
import sendResponse from "../../middleware/sendResponse";
import { StatusCodes } from "http-status-codes";


const createUserController = catchAsync(async (req: Request, res: Response) => {
    const body = req.body
    const result = await userServices.createUserIntoDB(body)
    sendResponse(res, { statusCode: StatusCodes.CREATED, message: "Please check your email for verification", data: result, success: true })
})

const getAllUsersController = catchAsync(async (req: Request, res: Response) => {
    const result = await userServices.getAllUsersFromDB(req.query)
    sendResponse(res, { statusCode: StatusCodes.OK, message: "Users retrieved successfully", data: result, success: true })
})  

const changePasswordController = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.user
    const body = req.body as any
    const result = await userServices.changePasswordIntoDB(id, body)
    sendResponse(res, { statusCode: StatusCodes.OK, message: "User updated successfully", data: result, success: true })
})

const updateUserController = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.user
    const body = req?.body as any
    const image = req?.file as any
    const result = await userServices.updateUserIntoDB(id, body, image)
    sendResponse(res, { statusCode: StatusCodes.OK, message: "User updated successfully", data: result, success: true })
})

const getMyProfileController = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.user
    const result = await userServices.getMyProfile(id)
    sendResponse(res, { statusCode: StatusCodes.OK, message: "User profile retrieved successfully", data: result, success: true })
})

const getUserByIdController = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params
    const loggedInUserId = req.user?.id
    const result = await userServices.getUserById(id, loggedInUserId)
    sendResponse(res, { statusCode: StatusCodes.OK, message: "User retrieved successfully", data: result, success: true })
})

const deleteUserController = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params
    const result = await userServices.deleteUserFromDB(id)
    sendResponse(res, { statusCode: StatusCodes.OK, message: "User deleted successfully", data: result, success: true })
})

const deleteMeController = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.user
    const result = await userServices.deleteUserFromDB(id)
    sendResponse(res, { statusCode: StatusCodes.OK, message: "User deleted successfully", data: result, success: true })
})

const toggleUserBanController = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params
    const result = await userServices.toggleUserBan(id)
    sendResponse(res, { 
        statusCode: StatusCodes.OK, 
        message: result.isBanned ? "User banned successfully" : "User unbanned successfully", 
        data: result, 
        success: true 
    })
})

const getBannedUsersController = catchAsync(async (req: Request, res: Response) => {
    const result = await userServices.getBannedUsersFromDB(req.query)
    sendResponse(res, { 
        statusCode: StatusCodes.OK, 
        message: "Banned users retrieved successfully", 
        data: result, 
        success: true 
    })
})

export const userController = { 
    createUserController, 
    updateUserController, 
    changePasswordController, 
    getMyProfileController, 
    getUserByIdController, 
    deleteUserController, 
    deleteMeController,
    toggleUserBanController,
    getAllUsersController,
    getBannedUsersController
}