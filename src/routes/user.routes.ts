import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";
import { createUser, listUsers, updateUser } from "../controllers/user.controller";
import { validateRequest } from "../middlewares/validate.middleware";
import { createUserSchema, listUsersQuerySchema, updateUserSchema, userIdParamSchema } from "../validators/user.validator";

const userRouter = Router();

userRouter.use(authMiddleware);

userRouter.get(
  "/",
  authorizeRoles(["ADMIN"]),
  validateRequest({ query: listUsersQuerySchema }),
  listUsers,
);

userRouter.post(
  "/",
  authorizeRoles(["ADMIN"]),
  validateRequest({ body: createUserSchema }),
  createUser,
);

userRouter.patch(
  "/:id",
  authorizeRoles(["ADMIN"]),
  validateRequest({ params: userIdParamSchema, body: updateUserSchema }),
  updateUser,
);

export default userRouter;