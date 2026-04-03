import type { RequestHandler } from "express";
import { ApiError } from "../utils/apiError";
import type { UserRole } from "../types";

export const authorizeRoles = (allowedRoles: UserRole[]): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      next(new ApiError(401, "Authentication required"));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, "You are not allowed to perform this action"));
      return;
    }

    next();
  };
};