import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";
import { validateRequest } from "../middlewares/validate.middleware";
import { getCategoryTotals, getSummary, getTrends } from "../controllers/dashboard.controller";
import {
  dashboardCategoriesQuerySchema,
  dashboardSummaryQuerySchema,
  dashboardTrendsQuerySchema,
} from "../validators/dashboard.validator";

const dashboardRouter = Router();

dashboardRouter.use(authMiddleware);
dashboardRouter.use(authorizeRoles(["VIEWER", "ANALYST", "ADMIN"]));

dashboardRouter.get("/summary", validateRequest({ query: dashboardSummaryQuerySchema }), getSummary);
dashboardRouter.get("/trends", validateRequest({ query: dashboardTrendsQuerySchema }), getTrends);
dashboardRouter.get("/categories", validateRequest({ query: dashboardCategoriesQuerySchema }), getCategoryTotals);

export default dashboardRouter;