import { z } from "zod";

const roleSchema = z.enum(["VIEWER", "ANALYST", "ADMIN"]);
const userStatusSchema = z.enum(["ACTIVE", "INACTIVE"]);

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const userIdParamSchema = z.object({
  id: z.string().cuid("Invalid user id"),
});

export const createUserSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80, "Name is too long"),
    email: z.string().trim().toLowerCase().email("Invalid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(64, "Password must be at most 64 characters"),
    role: roleSchema.default("VIEWER"),
    status: userStatusSchema.default("ACTIVE"),
  })
  .strict();

export const updateUserSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80, "Name is too long").optional(),
    role: roleSchema.optional(),
    status: userStatusSchema.optional(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(64, "Password must be at most 64 characters")
      .optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required for update",
  });

export const listUsersQuerySchema = paginationSchema.extend({
  role: roleSchema.optional(),
  status: userStatusSchema.optional(),
  search: z.string().trim().min(1).max(80).optional(),
});

export type UserIdParamInput = z.infer<typeof userIdParamSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ListUsersQueryInput = z.infer<typeof listUsersQuerySchema>;