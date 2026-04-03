import jwt from "jsonwebtoken";
import type { RequestHandler } from "express";
import { prisma } from "../prisma/client";
import { ApiError } from "../utils/apiError";
import { catchAsync } from "../utils/helpers";
import { config } from "../config";
import type { JwtPayload } from "../types";

const parseTokenFromCookie = (cookies: Record<string, unknown> | undefined): string => {
  const tokenValue = cookies?.[config.authCookieName];

  if (!tokenValue || typeof tokenValue !== "string") {
    throw new ApiError(401, "Authentication cookie is missing");
  }

  return tokenValue;
};

const verifyToken = (token: string): JwtPayload => {
  try {
    const decoded = jwt.verify(token, config.jwtSecret);

    if (!decoded || typeof decoded === "string" || !("userId" in decoded)) {
      throw new ApiError(401, "Invalid authentication token");
    }

    return decoded as JwtPayload;
  } catch {
    throw new ApiError(401, "Invalid or expired authentication token");
  }
};

export const authMiddleware: RequestHandler = catchAsync(async (req, _res, next) => {
  const token = parseTokenFromCookie(req.cookies as Record<string, unknown> | undefined);
  const decoded = verifyToken(token);

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
    },
  });

  if (!user) {
    throw new ApiError(401, "User not found for this token");
  }

  if (user.status !== "ACTIVE") {
    throw new ApiError(403, "Your account is inactive. Please contact admin.");
  }

  req.user = user;
  next();
});