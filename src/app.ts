import express from "express";

import { errorMiddleware } from "@middleware/error.middleware";
import authRouter from "@modules/auth/auth.routes";
import blogsRouter from "@modules/blogs/blogs.routes";
import userRouter, { userPublicRouter } from "@modules/user/user.routes";
import cors from "cors";
import { logger } from "@middleware/logger.middleware";
import { verifyJWTToken } from "@middleware/auth.middleware";
import uploadRouter from "@modules/upload/upload.routes";
import cookieParser from "cookie-parser";
import { categoriesPublicRouter } from "@modules/category/category.routes";
import adminRouter from "@modules/admin/admin.routes";
import { AppConfigs } from "@configs/env";

const app = express();

app.use(
  cors({
    origin: AppConfigs.ALLOWED_ORIGINS,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(cookieParser());
app.use(express.json());
app.use(logger);

app.get("/", (_req, res) => {
  res.send("This is a test Blogs app");
});

const API_PREFIX = "/api/v1";

app.use(`${API_PREFIX}/auth`, authRouter);
app.use(`${API_PREFIX}/upload`, verifyJWTToken, uploadRouter);
app.use(`${API_PREFIX}/blogs`, blogsRouter);
app.use(`${API_PREFIX}/users`, userPublicRouter);
app.use(`${API_PREFIX}/me`, verifyJWTToken, userRouter);
app.use(`${API_PREFIX}/categories`, categoriesPublicRouter);
app.use(`${API_PREFIX}/admin`, adminRouter);

app.use(errorMiddleware);

export default app;
