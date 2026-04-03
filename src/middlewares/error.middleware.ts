import type { ErrorRequestHandler } from "express";
import { ApiError } from "../utils/apiError";
import { apiErrorResponse } from "../utils/apiResponse";

export const errorMiddleware: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json(apiErrorResponse(err.message, err.details));
    return;
  }

  if (err instanceof Error) {
    res.status(500).json(apiErrorResponse(err.message));
    return;
  }

  res.status(500).json(apiErrorResponse("Internal server error"));
};