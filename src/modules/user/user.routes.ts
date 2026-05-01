import { Router } from "express";
import { createUserBlog, getUserBlogs } from "./user.controller";
import validateData from "@middleware/validate.middleware";
import { BlogValidationSchema } from "./user.schema";

const userRouter = Router();

userRouter.get("/blogs", getUserBlogs);
userRouter.post("/blog", validateData(BlogValidationSchema), createUserBlog);

export default userRouter;
