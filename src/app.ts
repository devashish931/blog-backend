import express from "express";

import { errorMiddleware } from "@middleware/error.middleware";
import authRouter from "@modules/auth/auth.routes";
import blogsRouter from "@modules/blogs/blogs.routes";
import userRouter from "@modules/user/user.routes";
import cors from "cors";

const app = express();

app.use(cors());

app.use(express.json());

app.get("/", (req, res) => {
  res.send("This is a test Blogs app");
});

app.use("/auth", authRouter);

app.use("/blogs", blogsRouter);

app.use("/my", userRouter);

app.use(errorMiddleware);

export default app;
