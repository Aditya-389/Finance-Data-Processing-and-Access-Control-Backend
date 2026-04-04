import type { RequestHandler } from "express";
import { apiSuccess } from "../utils/apiResponse";
import { catchAsync } from "../utils/helpers";
import * as recordService from "../services/record.service";
import type { CreateRecordInput, ListRecordsQueryInput, RecordIdParamInput, UpdateRecordInput } from "../validators/record.validator";
import { ApiError } from "../utils/apiError";

export const createRecord: RequestHandler = catchAsync(async (req, res) => {
  const payload = (req.validated?.body ?? req.body) as CreateRecordInput;
  const result = await recordService.createRecord(payload, req.user?.id);

  res.status(201).json(apiSuccess("Record created successfully", result));
});

export const listRecords: RequestHandler = catchAsync(async (req, res) => {
  const query = (req.validated?.query ?? req.query) as ListRecordsQueryInput;

  if (query.includeDeleted && req.user?.role !== "ADMIN") {
    throw new ApiError(403, "Only admins can include deleted records");
  }

  const result = await recordService.listRecords(query);

  res.status(200).json(apiSuccess("Records fetched successfully", result));
});

export const updateRecord: RequestHandler = catchAsync(async (req, res) => {
  const params = (req.validated?.params ?? req.params) as RecordIdParamInput;
  const payload = (req.validated?.body ?? req.body) as UpdateRecordInput;
  const result = await recordService.updateRecord(params.id, payload);

  res.status(200).json(apiSuccess("Record updated successfully", result));
});

export const deleteRecord: RequestHandler = catchAsync(async (req, res) => {
  const params = (req.validated?.params ?? req.params) as RecordIdParamInput;
  const result = await recordService.softDeleteRecord(params.id);

  res.status(200).json(apiSuccess("Record deleted successfully", result));
});