import { RequestHandler } from "express";
import { getBlogsService } from "./blogs.services";
import { StatusCodes } from "http-status-codes";

export const getBlogs: RequestHandler = async (req, res, next) => {
  try {
    const blogs = await getBlogsService();
    const transformedBlogs = blogs.map(({ title, content, status, slug }) => ({
      title,
      content,
      slug,
    }));
    res.status(StatusCodes.OK).json({ success: true, data: transformedBlogs });
  } catch (error) {
    next(error);
  }
};
