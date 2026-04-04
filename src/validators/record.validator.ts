import { z } from "zod";

const recordTypeSchema = z.enum(["INCOME", "EXPENSE"]);
const sortBySchema = z.enum(["date", "amount", "createdAt"]);
const sortOrderSchema = z.enum(["asc", "desc"]);

const optionalString = z
  .string()
  .transform((value) => value.trim())
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const recordIdParamSchema = z.object({
  id: z.string().cuid("Invalid record id"),
});

export const createRecordSchema = z
  .object({
    amount: z.coerce.number().positive("Amount must be greater than 0"),
    type: recordTypeSchema,
    category: z.string().trim().min(2, "Category must be at least 2 characters").max(60, "Category is too long"),
    date: z.coerce.date(),
    notes: optionalString,
  })
  .strict();

export const updateRecordSchema = z
  .object({
    amount: z.coerce.number().positive("Amount must be greater than 0").optional(),
    type: recordTypeSchema.optional(),
    category: z
      .string()
      .trim()
      .min(2, "Category must be at least 2 characters")
      .max(60, "Category is too long")
      .optional(),
    date: z.coerce.date().optional(),
    notes: optionalString,
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required for update",
  });

export const listRecordsQuerySchema = paginationSchema
  .extend({
    type: recordTypeSchema.optional(),
    category: z.string().trim().min(1).max(60).optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    includeDeleted: z.coerce.boolean().default(false),
    sortBy: sortBySchema.default("date"),
    sortOrder: sortOrderSchema.default("desc"),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) {
        return true;
      }

      return data.startDate <= data.endDate;
    },
    {
      message: "startDate must be less than or equal to endDate",
      path: ["startDate"],
    },
  );

export type RecordIdParamInput = z.infer<typeof recordIdParamSchema>;
export type CreateRecordInput = z.infer<typeof createRecordSchema>;
export type UpdateRecordInput = z.infer<typeof updateRecordSchema>;
export type ListRecordsQueryInput = z.infer<typeof listRecordsQuerySchema>;