import express from "express";
import cookieParser from "cookie-parser";
import routes from "./routes";
import { errorMiddleware } from "./middlewares/error.middleware";
import { ApiError } from "./utils/apiError";

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use("/api", routes);

app.use((_req, _res, next) => {
  next(new ApiError(404, "Route not found"));
});

app.use(errorMiddleware);

export default app;