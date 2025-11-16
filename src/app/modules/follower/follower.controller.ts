import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../middleware/sendResponse";
import { FollowerServices } from "./follower.service";
import { StatusCodes } from "http-status-codes";

const followUser = catchAsync(async (req, res) => {
  const { id: followerId } = req.user;
  const { userId: followeeId } = req.body;

  const result = await FollowerServices.followUser(followerId, followeeId);

  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: "Followed successfully",
    data: result,
  });
});

const unfollowUser = catchAsync(async (req, res) => {
  const { id: followerId } = req.user;
  const { userId: followeeId } = req.body;

  const result = await FollowerServices.unfollowUser(followerId, followeeId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Unfollowed successfully",
    data: result,
  });
});

const getMyFollowers = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const result = await FollowerServices.getFollowers(userId, req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Followers retrieved successfully",
    data: result,
  });
});

const getMyFollowing = catchAsync(async (req, res) => {
  const { id: userId } = req.user;
  const result = await FollowerServices.getFollowing(userId, req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Following retrieved successfully",
    data: result,
  });
});

const getUserFollowers = catchAsync(async (req, res) => {
  const { id: userId } = req.params;
  const result = await FollowerServices.getFollowers(userId, req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Followers retrieved successfully",
    data: result,
  });
});

const getUserFollowing = catchAsync(async (req, res) => {
  const { id: userId } = req.params;
  const result = await FollowerServices.getFollowing(userId, req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Following retrieved successfully",
    data: result,
  });
});

export const FollowerControllers = {
  followUser,
  unfollowUser,
  getMyFollowers,
  getMyFollowing,
  getUserFollowers,
  getUserFollowing,
};
