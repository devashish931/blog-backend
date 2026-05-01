import { Router } from "express";
import { getBlogs, getSingleBlog } from "./blogs.controller";

const blogsRouter = Router();

blogsRouter.get("/", getBlogs);
blogsRouter.get("/:slug", getSingleBlog);

export default blogsRouter;
