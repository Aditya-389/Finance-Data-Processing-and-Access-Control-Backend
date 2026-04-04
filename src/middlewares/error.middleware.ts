import type { ErrorRequestHandler } from "express";
import { ApiError } from "../utils/apiError";
import { apiErrorResponse } from "../utils/apiResponse";
import { config } from "../config";

export const errorMiddleware: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json(apiErrorResponse(err.message, err.details));
    return;
  }

  if (err instanceof Error) {
    if (config.nodeEnv !== "production") {
      console.error(err);
    }

    res.status(500).json(apiErrorResponse("Internal server error"));
    return;
  }

  res.status(500).json(apiErrorResponse("Internal server error"));
};