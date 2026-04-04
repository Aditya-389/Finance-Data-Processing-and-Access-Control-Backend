import type { RequestHandler } from "express";
import { apiSuccess } from "../utils/apiResponse";
import { catchAsync } from "../utils/helpers";
import { ApiError } from "../utils/apiError";
import * as dashboardService from "../services/dashboard.service";
import type {
  DashboardCategoriesQueryInput,
  DashboardSummaryQueryInput,
  DashboardTrendsQueryInput,
} from "../validators/dashboard.validator";

const assertIncludeDeletedPermission = (
  includeDeleted: boolean,
  role: "VIEWER" | "ANALYST" | "ADMIN" | undefined,
) => {
  if (includeDeleted && role !== "ADMIN") {
    throw new ApiError(403, "Only admins can include deleted records");
  }
};

export const getSummary: RequestHandler = catchAsync(async (req, res) => {
  const query = (req.validated?.query ?? req.query) as DashboardSummaryQueryInput;

  assertIncludeDeletedPermission(query.includeDeleted, req.user?.role);

  const result = await dashboardService.getSummary(query);

  res.status(200).json(apiSuccess("Dashboard summary fetched successfully", result));
});

export const getTrends: RequestHandler = catchAsync(async (req, res) => {
  const query = (req.validated?.query ?? req.query) as DashboardTrendsQueryInput;

  assertIncludeDeletedPermission(query.includeDeleted, req.user?.role);

  const result = await dashboardService.getTrends(query);

  res.status(200).json(apiSuccess("Dashboard trends fetched successfully", result));
});

export const getCategoryTotals: RequestHandler = catchAsync(async (req, res) => {
  const query = (req.validated?.query ?? req.query) as DashboardCategoriesQueryInput;

  assertIncludeDeletedPermission(query.includeDeleted, req.user?.role);

  const result = await dashboardService.getCategoryTotals(query);

  res.status(200).json(apiSuccess("Dashboard category totals fetched successfully", result));
});