import { NextFunction, Request, Response } from "express";
import ApiError from "../error/ApiErrors";
import { StatusCodes } from "http-status-codes";
import { prisma } from "../../utils/prisma";

/**
 * Middleware to check if user is banned
 * Use this middleware for actions that banned users should not be able to perform
 * (reactions, comments, replies)
 */
export const checkBanned = async (
  req: Request & { user?: any },
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user || !req.user.id) {
      // If no user, skip ban check (auth middleware will handle authentication)
      return next();
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { isBanned: true }
    });

    if (!user) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, "User not found!");
    }

    if (user.isBanned) {
      throw new ApiError(
        StatusCodes.FORBIDDEN,
        "You are banned from performing this action. Please contact support."
      );
    }

    next();
  } catch (err) {
    next(err);
  }
};
