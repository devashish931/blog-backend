import express from "express";

import { errorMiddleware } from "@middleware/error.middleware";
import authRouter from "@modules/auth/auth.routes";
import blogsRouter from "@modules/blogs/blogs.routes";
import categoriesRouter from "@modules/category/category.routes";
import userRouter from "@modules/user/user.routes";
import cors from "cors";
import { logger } from "@middleware/logger.middleware";

const app = express();

app.use(cors());

app.use(express.json());
app.use(logger);

app.get("/", (_req, res) => {
  res.send("This is a test Blogs app");
});

const API_PREFIX = "/api/v1";

app.use(`${API_PREFIX}/auth`, authRouter);
app.use(`${API_PREFIX}/blogs`, blogsRouter);
app.use(`${API_PREFIX}/me`, userRouter);
app.use(`${API_PREFIX}/categories`, categoriesRouter);

app.use(errorMiddleware);

export default app;
