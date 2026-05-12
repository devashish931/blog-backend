import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import {
  changePasswordService,
  createUserBlogService,
  getUserBlogsService,
  getUserSingleBlogService,
  updateUserBlogService,
} from "./user.services";
import { BLOG_STATUS, ErrorTypes } from "@shared/enums";

export const getUserBlogListController: RequestHandler = async (
  req,
  res,
  next,
) => {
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

export const getUserSingleBlogController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const userId = req.userId || "";
    const blogSlug = req.params["slug"] as string;

    if (!blogSlug) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, data: null, message: "Slug isn't provided" });
    }

    const blog = await getUserSingleBlogService(blogSlug, userId);

    res.status(StatusCodes.OK).json({
      success: true,
      data: blog,
      message: null,
    });
  } catch (error) {
    next(error);
  }
};

export const createUserBlogController: RequestHandler = async (
  req,
  res,
  next,
) => {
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

export const publishUserBlogController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const userId = req.userId || "";
    const blogSlug = req.params["slug"] as string;

    if (!blogSlug) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, data: null, message: "Slug isn't provided" });
    }

    const blog = await updateUserBlogService(blogSlug, userId, {
      status: BLOG_STATUS.PUBLISHED,
    });

    if (!blog) {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ success: false, data: null, message: "Blog publish failed" });
    }

    const { title, content, status, slug } = blog?.toObject() || {};
    res.status(StatusCodes.OK).json({
      success: true,
      data: { title, content, status, slug },
      message: "Blog published successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const unPublishUserBlogController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const userId = req.userId || "";
    const blogSlug = req.params["slug"] as string;

    if (!blogSlug) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, data: null, message: "Slug isn't provided" });
    }

    const blog = await updateUserBlogService(blogSlug, userId, {
      status: BLOG_STATUS.ARCHIVED,
    });

    if (!blog) {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ success: false, data: null, message: "Blog unpublish failed" });
    }

    const { title, content, status, slug } = blog?.toObject() || {};
    res.status(StatusCodes.OK).json({
      success: true,
      data: { title, content, status, slug },
      message: "Blog unpublished successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const changePasswordController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const userId = req.userId || "";
    const data = await changePasswordService(req.body, userId);

    if (!data) {
      return res.status(StatusCodes.FORBIDDEN).json({
        code: ErrorTypes.ValidationError,
        message: "Current password is incorrect",
        data: null,
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data,
      message: "Password changed successfully",
    });
  } catch (error) {
    next(error);
  }
};
