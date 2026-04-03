import type { RequestHandler } from "express";
import { apiSuccess } from "../utils/apiResponse";
import { catchAsync } from "../utils/helpers";
import * as userService from "../services/user.service";
import type { CreateUserInput, ListUsersQueryInput, UpdateUserInput, UserIdParamInput } from "../validators/user.validator";

export const listUsers: RequestHandler = catchAsync(async (req, res) => {
  const query = (req.validated?.query ?? req.query) as ListUsersQueryInput;
  const result = await userService.listUsers(query);

  res.status(200).json(apiSuccess("Users fetched successfully", result));
});

export const createUser: RequestHandler = catchAsync(async (req, res) => {
  const payload = (req.validated?.body ?? req.body) as CreateUserInput;
  const result = await userService.createUser(payload);

  res.status(201).json(apiSuccess("User created successfully", result));
});

export const updateUser: RequestHandler = catchAsync(async (req, res) => {
  const params = (req.validated?.params ?? req.params) as UserIdParamInput;
  const payload = (req.validated?.body ?? req.body) as UpdateUserInput;
  const result = await userService.updateUser(params.id, payload);

  res.status(200).json(apiSuccess("User updated successfully", result));
});