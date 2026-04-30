import { RequestHandler } from "express";
import { createBlogService, getBlogsService } from "./blogs.services";
import { StatusCodes } from "http-status-codes";

export const getBlogs: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";
    const blogs = await getBlogsService(userId);
    const transformedBlogs = blogs.map(({ title, content }) => ({
      title,
      content,
    }));
    res.status(StatusCodes.OK).json({ success: true, data: transformedBlogs });
  } catch (error) {
    next(error);
  }
};

export const createBlog: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";
    const blog = await createBlogService(req.body, userId);
    const { title, content } = blog;
    res.status(StatusCodes.OK).json({
      success: true,
      data: { title, content },
      message: "Blog created successfully",
    });
  } catch (error) {
    next(error);
  }
};
