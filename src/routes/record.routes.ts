import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";
import { createRecord, deleteRecord, listRecords, updateRecord } from "../controllers/record.controller";
import { validateRequest } from "../middlewares/validate.middleware";
import { createRecordSchema, listRecordsQuerySchema, recordIdParamSchema, updateRecordSchema } from "../validators/record.validator";

const recordRouter = Router();

recordRouter.use(authMiddleware);

recordRouter.get(
  "/",
  authorizeRoles(["ANALYST", "ADMIN"]),
  validateRequest({ query: listRecordsQuerySchema }),
  listRecords,
);

recordRouter.post(
  "/",
  authorizeRoles(["ADMIN"]),
  validateRequest({ body: createRecordSchema }),
  createRecord,
);

recordRouter.patch(
  "/:id",
  authorizeRoles(["ADMIN"]),
  validateRequest({ params: recordIdParamSchema, body: updateRecordSchema }),
  updateRecord,
);

recordRouter.delete(
  "/:id",
  authorizeRoles(["ADMIN"]),
  validateRequest({ params: recordIdParamSchema }),
  deleteRecord,
);

export default recordRouter;