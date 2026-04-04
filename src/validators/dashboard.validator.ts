import { z } from "zod";

const recordTypeSchema = z.enum(["INCOME", "EXPENSE"]);
const trendIntervalSchema = z.enum(["day", "week", "month"]);

const baseDashboardQuerySchema = z
  .object({
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    includeDeleted: z.coerce.boolean().default(false),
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

export const dashboardSummaryQuerySchema = baseDashboardQuerySchema;

export const dashboardCategoriesQuerySchema = baseDashboardQuerySchema.extend({
  type: recordTypeSchema.optional(),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const dashboardTrendsQuerySchema = baseDashboardQuerySchema.extend({
  interval: trendIntervalSchema.default("month"),
  limit: z.coerce.number().int().min(1).max(60).default(12),
});

export type DashboardSummaryQueryInput = z.infer<typeof dashboardSummaryQuerySchema>;
export type DashboardCategoriesQueryInput = z.infer<typeof dashboardCategoriesQuerySchema>;
export type DashboardTrendsQueryInput = z.infer<typeof dashboardTrendsQuerySchema>