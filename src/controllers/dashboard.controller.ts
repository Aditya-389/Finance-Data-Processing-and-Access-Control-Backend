import type { RequestHandler } from "express";
import { apiSuccess } from "../utils/apiResponse";

export const getSummary: RequestHandler = (req, res) => {
  res.status(200).json(
    apiSuccess("Dashboard summary endpoint: VIEWER/ANALYST/ADMIN access granted", {
      accessedBy: req.user,
    }),
  );
};

export const getTrends: RequestHandler = (req, res) => {
  res.status(200).json(
    apiSuccess("Dashboard trends endpoint: VIEWER/ANALYST/ADMIN access granted", {
      accessedBy: req.user,
    }),
  );
};

export const getCategoryTotals: RequestHandler = (req, res) => {
  res.status(200).json(
    apiSuccess("Dashboard categories endpoint: VIEWER/ANALYST/ADMIN access granted", {
      accessedBy: req.user,
    }),
  );
};