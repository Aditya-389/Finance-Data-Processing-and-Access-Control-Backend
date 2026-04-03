import type { RequestHandler } from "express";
import { apiSuccess } from "../utils/apiResponse";
import { catchAsync } from "../utils/helpers";
import * as authService from "../services/auth.service";
import type { AuthLoginInput, AuthRegisterInput } from "../validators/auth.validator";
import { config } from "../config";

const attachAuthCookie = (res: Parameters<RequestHandler>[1], token: string) => {
  res.cookie(config.authCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: config.isProduction,
    maxAge: 24 * 60 * 60 * 1000,
  });
};

export const register: RequestHandler = catchAsync(async (req, res) => {
  const payload = (req.validated?.body ?? req.body) as AuthRegisterInput;
  const result = await authService.register(payload);

  attachAuthCookie(res, result.token);

  res.status(201).json(apiSuccess("User registered successfully", { user: result.user }));
});

export const login: RequestHandler = catchAsync(async (req, res) => {
  const payload = (req.validated?.body ?? req.body) as AuthLoginInput;
  const result = await authService.login(payload);

  attachAuthCookie(res, result.token);

  res.status(200).json(apiSuccess("Login successful", { user: result.user }));
});

export const logout: RequestHandler = (_req, res) => {
  res.clearCookie(config.authCookieName, {
    httpOnly: true,
    sameSite: "lax",
    secure: config.isProduction,
  });

  res.status(200).json(apiSuccess("Logout successful"));
};