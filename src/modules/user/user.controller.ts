import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { createUserBlogService, getUserBlogsService } from "./user.services";

export const getUserBlogs: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";
    const options = req.query || {};
    const blogs = await getUserBlogsService(userId, options);

    res.status(StatusCodes.OK).json({
      success: true,
      data: blogs,
      message: null,
    });
  } catch (error) {
    next(error);
  }
};

export const createUserBlog: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";
    const blog = await createUserBlogService(req.body, userId);
    const { title, content, status, slug } = blog;
    res.status(StatusCodes.OK).json({
      success: true,
      data: { title, content, status, slug },
      message: "Blog created successfully",
    });
  } catch (error) {
    next(error);
  }
};
