import bcrypt from "bcrypt";
import { prisma } from "../prisma/client";
import { ApiError } from "../utils/apiError";
import type { CreateUserInput, ListUsersQueryInput, UpdateUserInput } from "../validators/user.validator";

const SALT_ROUNDS = 10;

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  status: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const listUsers = async (query: ListUsersQueryInput) => {
  const { page, limit, role, status, search } = query;

  const where = {
    ...(role ? { role } : {}),
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            {
              name: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            {
              email: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: userSelect,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items: users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const createUser = async (payload: CreateUserInput) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: payload.email },
    select: { id: true },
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
      role: payload.role,
      status: payload.status,
    },
    select: userSelect,
  });

  return createdUser;
};

export const updateUser = async (id: string, payload: UpdateUserInput) => {
  const existingUser = await prisma.user.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existingUser) {
    throw new ApiError(404, "User not found");
  }

  const data: {
    name?: string;
    role?: "VIEWER" | "ANALYST" | "ADMIN";
    status?: "ACTIVE" | "INACTIVE";
    password?: string;
  } = {};

  if (payload.name !== undefined) {
    data.name = payload.name;
  }

  if (payload.role !== undefined) {
    data.role = payload.role;
  }

  if (payload.status !== undefined) {
    data.status = payload.status;
  }

  if (payload.password !== undefined) {
    data.password = await bcrypt.hash(payload.password, SALT_ROUNDS);
  }

  const updatedUser = await prisma.user.update({
    where: { id },
    data,
    select: userSelect,
  });

  return updatedUser;
};