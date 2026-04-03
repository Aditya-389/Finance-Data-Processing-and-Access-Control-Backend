import { Router } from "express";
import authRouter from "./auth.routes";
import userRouter from "./user.routes";
import recordRouter from "./record.routes";
import dashboardRouter from "./dashboard.routes";
import { apiSuccess } from "../utils/apiResponse";

const router = Router();

router.get("/health", (_req, res) => {
  res.status(200).json(apiSuccess("API is healthy"));
});

router.use("/auth", authRouter);
router.use("/users", userRouter);
router.use("/records", recordRouter);
router.use("/dashboard", dashboardRouter);

export default router;