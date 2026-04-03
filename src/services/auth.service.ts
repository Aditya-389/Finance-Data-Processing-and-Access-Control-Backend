import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../prisma/client";
import { ApiError } from "../utils/apiError";
import { config } from "../config";
import type { AuthLoginInput, AuthRegisterInput } from "../validators/auth.validator";
import type { JwtPayload } from "../types";

const SALT_ROUNDS = 10;

const createAccessToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, config.jwtSecret, { expiresIn: "1d" });
};

const sanitizeUser = (user: {
  id: string;
  name: string;
  email: string;
  role: "VIEWER" | "ANALYST" | "ADMIN";
  status: "ACTIVE" | "INACTIVE";
}) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
});

export const register = async (payload: AuthRegisterInput) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: payload.email },
  });

  if (existingUser) {
    throw new ApiError(409, "User with this email already exists");
  }

  const hashedPassword = await bcrypt.hash(payload.password, SALT_ROUNDS);

  const createdUser = await prisma.user.create({
    data: {
      name: payload.name,
      email: payload.email,
      password: hashedPassword,
      role: "VIEWER",
      status: "ACTIVE",
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
    },
  });

  const token = createAccessToken({
    userId: createdUser.id,
    role: createdUser.role,
  });

  return {
    token,
    user: sanitizeUser(createdUser),
  };
};

export const login = async (payload: AuthLoginInput) => {
  const user = await prisma.user.findUnique({
    where: { email: payload.email },
    select: {
      id: true,
      name: true,
      email: true,
      password: true,
      role: true,
      status: true,
    },
  });

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(payload.password, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (user.status !== "ACTIVE") {
    throw new ApiError(403, "Your account is inactive. Please contact admin.");
  }

  const token = createAccessToken({
    userId: user.id,
    role: user.role,
  });

  return {
    token,
    user: sanitizeUser(user),
  };
};