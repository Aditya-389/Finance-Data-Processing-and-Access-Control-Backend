import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";
import { getCategoryTotals, getSummary, getTrends } from "../controllers/dashboard.controller";

const dashboardRouter = Router();

dashboardRouter.use(authMiddleware);
dashboardRouter.use(authorizeRoles(["VIEWER", "ANALYST", "ADMIN"]));

dashboardRouter.get("/summary", getSummary);
dashboardRouter.get("/trends", getTrends);
dashboardRouter.get("/categories", getCategoryTotals);

export default dashboardRouter;