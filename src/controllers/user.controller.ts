import type { RequestHandler } from "express";
import { apiSuccess } from "../utils/apiResponse";

export const listUsers: RequestHandler = (req, res) => {
  res.status(200).json(
    apiSuccess("Users endpoint: ADMIN access granted", {
      accessedBy: req.user,
    }),
  );
};

export const createUser: RequestHandler = (req, res) => {
  res.status(201).json(
    apiSuccess("Create user endpoint: ADMIN access granted", {
      accessedBy: req.user,
      payload: req.body,
    }),
  );
};

export const updateUser: RequestHandler = (req, res) => {
  res.status(200).json(
    apiSuccess("Update user endpoint: ADMIN access granted", {
      accessedBy: req.user,
      userId: req.params.id,
      payload: req.body,
    }),
  );
};