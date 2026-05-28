import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import {
  changePasswordService,
  createUserBlogService,
  deleteUserBlogService,
  getMyInfoService,
  getUserBlogsService,
  getUserSingleBlogService,
  updateUserBlogService,
} from "./user.services";
import { BLOG_STATUS, ErrorTypes } from "@shared/enums";
import { transformBlogData, transformBlogsListData } from "@shared/transform";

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
        blogs: transformBlogsListData(blogs),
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
      data: transformBlogData(blog),
      message: null,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUserBlogController: RequestHandler = async (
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

    const blog = await deleteUserBlogService(blogSlug, userId);

    res.status(StatusCodes.OK).json({
      success: true,
      data: transformBlogData(blog),
      message: "Blog deleted successfully",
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
    res.status(StatusCodes.CREATED).json({
      success: true,
      data: { title, content, status, slug },
      message: "Blog created successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserBlogController: RequestHandler = async (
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

    const blogData = req.body || {};

    const currentTime = new Date().toISOString();
    const blog = await updateUserBlogService(blogSlug, userId, {
      ...blogData,
      updatedAt: currentTime,
    });

    if (!blog) {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ success: false, data: null, message: "Blog publish failed" });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: transformBlogData(blog),
      message: "Blog published successfully",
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

    const currentTime = new Date().toISOString();
    const blog = await updateUserBlogService(blogSlug, userId, {
      status: BLOG_STATUS.PUBLISHED,
      publishedAt: currentTime,
    });

    if (!blog) {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ success: false, data: null, message: "Blog publish failed" });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: transformBlogData(blog),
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
      status: BLOG_STATUS.DRAFT,
      publishedAt: null,
    });

    if (!blog) {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ success: false, data: null, message: "Blog unpublish failed" });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: transformBlogData(blog),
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
    const jwtData = req.jwtData || null;

    const data = await changePasswordService(req.body, userId, jwtData);

    res.status(StatusCodes.OK).json({
      success: true,
      data,
      message: "Password changed successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getMyInfoController: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";

    const data = await getMyInfoService(userId);

    res.status(StatusCodes.OK).json({
      success: true,
      data,
      message: "User Info fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};
