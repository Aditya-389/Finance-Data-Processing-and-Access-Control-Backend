import type { RequestHandler } from "express";
import { apiSuccess } from "../utils/apiResponse";

export const createRecord: RequestHandler = (req, res) => {
  res.status(201).json(
    apiSuccess("Create record endpoint: ADMIN access granted", {
      accessedBy: req.user,
      payload: req.body,
    }),
  );
};

export const listRecords: RequestHandler = (req, res) => {
  res.status(200).json(
    apiSuccess("List records endpoint: ANALYST/ADMIN access granted", {
      accessedBy: req.user,
      filters: req.query,
    }),
  );
};

export const updateRecord: RequestHandler = (req, res) => {
  res.status(200).json(
    apiSuccess("Update record endpoint: ADMIN access granted", {
      accessedBy: req.user,
      recordId: req.params.id,
      payload: req.body,
    }),
  );
};

export const deleteRecord: RequestHandler = (req, res) => {
  res.status(200).json(
    apiSuccess("Delete record endpoint: ADMIN access granted", {
      accessedBy: req.user,
      recordId: req.params.id,
    }),
  );
};