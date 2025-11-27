import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../middleware/sendResponse";
import { TagServices } from "./tags.service";
import { StatusCodes } from "http-status-codes";

const createTag = catchAsync(async (req, res) => {
  const { name } = req.body;
  const tag = await TagServices.createTag(name);

  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: "Tag created successfully",
    data: tag,
  });
});

const getAllTags = catchAsync(async (req, res) => {
  const result = await TagServices.getAllTags(req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Tags retrieved successfully",
    data: result,
  });
});

const getSingleTag = catchAsync(async (req, res) => {
  const { id } = req.params;
  const tag = await TagServices.getSingleTag(id);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Tag retrieved successfully",
    data: tag,
  });
});

const updateTag = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  const tag = await TagServices.updateTag(id, name);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Tag updated successfully",
    data: tag,
  });
});

const deleteTag = catchAsync(async (req, res) => {
  const { id } = req.params;
  const tag = await TagServices.deleteTag(id);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Tag deleted successfully",
    data: tag,
  });
});

const getPopularTags = catchAsync(async (req, res) => {
  const { limit } = req.query;
  const tags = await TagServices.getPopularTags(limit ? Number(limit) : 10);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: "Popular tags retrieved successfully",
    data: tags,
  });
});

const createMultipleTags = catchAsync(async (req, res) => {
  const { names } = req.body;
  const result = await TagServices.createMultipleTags(names);

  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: `${result.created} tag(s) created, ${result.existing} already existed`,
    data: result,
  });
});

export const TagControllers = {
  createTag,
  getAllTags,
  getSingleTag,
  updateTag,
  deleteTag,
  getPopularTags,
  createMultipleTags,
};
