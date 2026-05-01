import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { createUserBlogService, getUserBlogsService } from "./user.services";
import { sanitizeQuery } from "@shared/utils";

export const getUserBlogs: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";
    const options = req.query || {};

    const { blogs, pagination } = await getUserBlogsService(userId, options);

    res.status(StatusCodes.OK).json({
      success: true,
      data: {
        blogs,
        pagination,
      },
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
