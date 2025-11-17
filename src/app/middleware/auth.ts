import { NextFunction, Request, Response } from "express";
import { JwtPayload, Secret } from "jsonwebtoken";
import ApiError from "../error/ApiErrors";
import { StatusCodes } from "http-status-codes";
import { jwtHelpers } from "../helper/jwtHelper";


const auth = (...roles: string[]) => {
  return async (
    req: Request & { user?: any },
    res: Response,
    next: NextFunction
  ) => {
    try {
      const token = req.headers.authorization;

      if (!token || !token.startsWith("Bearer ")) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "You are not authorized!");
      }
      const accessToken = token.split("Bearer ")[1];      

      const verifiedUser = jwtHelpers.verifyToken(accessToken) as JwtPayload

      req.user = verifiedUser;

      if (roles.length && !roles.includes(verifiedUser.role)) {
        throw new ApiError(
          StatusCodes.FORBIDDEN,
          "Forbidden, You are not authorized!"
        );
      }
      next();
    } catch (err) {
      next(err);
    }
  };
};

/**
 * Optional auth middleware - sets user if token exists, but doesn't throw error if missing
 * Use this for routes that can work with or without authentication
 */
export const optionalAuth = () => {
  return async (
    req: Request & { user?: any },
    res: Response,
    next: NextFunction
  ) => {
    try {
      const token = req.headers.authorization;

      // If no token, just continue without setting user
      if (!token || !token.startsWith("Bearer ")) {
        return next();
      }

      const accessToken = token.split("Bearer ")[1];
      
      try {
        const verifiedUser = jwtHelpers.verifyToken(accessToken) as JwtPayload;
        req.user = verifiedUser;
      } catch (err) {
        // Invalid token - continue without user (don't throw error)
        // This allows anonymous access
      }
      
      next();
    } catch (err) {
      next(err);
    }
  };
};

export default auth;
