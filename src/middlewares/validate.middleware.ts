import type { RequestHandler } from "express";
import type { z } from "zod";
import { ApiError } from "../utils/apiError";

type RequestSchemas = {
  body?: z.ZodTypeAny;
  query?: z.ZodTypeAny;
  params?: z.ZodTypeAny;
};

const mapZodIssues = (error: z.ZodError) => {
  return error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
    code: issue.code,
  }));
};

export const validateRequest = (schemas: RequestSchemas): RequestHandler => {
  return (req, _res, next) => {
    const bodyResult = schemas.body?.safeParse(req.body);

    if (bodyResult && !bodyResult.success) {
      next(new ApiError(400, "Validation failed", mapZodIssues(bodyResult.error)));
      return;
    }

    const queryResult = schemas.query?.safeParse(req.query);

    if (queryResult && !queryResult.success) {
      next(new ApiError(400, "Validation failed", mapZodIssues(queryResult.error)));
      return;
    }

    const paramsResult = schemas.params?.safeParse(req.params);

    if (paramsResult && !paramsResult.success) {
      next(new ApiError(400, "Validation failed", mapZodIssues(paramsResult.error)));
      return;
    }

    if (bodyResult?.success) {
      req.body = bodyResult.data;
    }

    if (queryResult?.success) {
      (req as unknown as { query: unknown }).query = queryResult.data;
    }

    if (paramsResult?.success) {
      (req as unknown as { params: unknown }).params = paramsResult.data;
    }

    next();
  };
};