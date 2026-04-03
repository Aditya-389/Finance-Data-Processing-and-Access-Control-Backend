import { Router } from "express";
import { login, logout, register } from "../controllers/auth.controller";
import { validateRequest } from "../middlewares/validate.middleware";
import { authLoginSchema, authRegisterSchema } from "../validators/auth.validator";
import { authMiddleware } from "../middlewares/auth.middleware";

const authRouter = Router();

authRouter.post("/register", validateRequest({ body: authRegisterSchema }), register);
authRouter.post("/login", validateRequest({ body: authLoginSchema }), login);
authRouter.post("/logout", authMiddleware, logout);

export default authRouter;