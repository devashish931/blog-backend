import { Router } from "express";
import { createBlog, getBlogs } from "./blogs.controller";
import validateData from "@middleware/validate.middleware";
import { BlogValidationSchema } from "./blogs.schema";

const blogsRouter = Router();

blogsRouter.get("/", getBlogs);
blogsRouter.post("/", validateData(BlogValidationSchema), createBlog);

export default blogsRouter;
