import { Router } from "express";
import { getBlogs } from "./blogs.controller";

const blogsRouter = Router();

blogsRouter.get("/", getBlogs);

export default blogsRouter;
