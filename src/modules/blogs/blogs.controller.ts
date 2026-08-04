import { RequestHandler } from "express";
import {
  getBlogsService,
  getSingleBlogService,
  createBlogService,
  updateBlogService,
  deleteBlogService,
  bookmarkToggleService,
  reportBlogService,
  getReportedBlogListService,
} from "./blogs.services";
import { StatusCodes } from "http-status-codes";
import { transformBlogData, transformBlogsListData } from "@shared/transform";
import { BLOG_STATUS } from "@shared/enums";
import { TBlogContext } from "@shared/types/blog";

export const getBlogListController: RequestHandler = async (req, res, next) => {
  try {
    const context: TBlogContext = { mode: "public" };
    const { blogs, pagination } = await getBlogsService(req.query, context);

    const transformedBlogs = transformBlogsListData(blogs);
    return res
      .status(StatusCodes.OK)
      .json({ success: true, data: { blogs: transformedBlogs, pagination } });
  } catch (error) {
    next(error);
  }
};

export const getSingleBlogController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const slugParam = req.params["slug"] as string;

    const blog = await getSingleBlogService(slugParam);

    if (!blog)
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ success: false, data: null, message: "Blog not found" });

    return res
      .status(StatusCodes.OK)
      .json({ success: true, data: transformBlogData(blog) });
  } catch (error) {
    next(error);
  }
};

export const getMyBlogsController: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";
    const options = req.query || {};

    const { blogs, pagination } = await getBlogsService(options, {
      mode: "user",
      userId,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      data: { blogs: transformBlogsListData(blogs), pagination },
      message: null,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyBlogController: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";
    const blogSlug = req.params["slug"] as string;

    if (!blogSlug) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, data: null, message: "Slug isn't provided" });
    }

    const blog = await getSingleBlogService(blogSlug, { mode: "user", userId });

    res.status(StatusCodes.OK).json({
      success: true,
      data: transformBlogData(blog),
      message: null,
    });
  } catch (error) {
    next(error);
  }
};

export const createBlogController: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";

    const blog = await createBlogService(req.body, userId);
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

export const getAdminBlogsController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const options = req.query || {};

    const { blogs, pagination } = await getBlogsService(options, {
      mode: "admin",
    });

    res.status(StatusCodes.OK).json({
      success: true,
      data: { blogs: transformBlogsListData(blogs), pagination },
      message: null,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminBlogController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const blogSlug = req.params["slug"] as string;

    if (!blogSlug) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, data: null, message: "Slug isn't provided" });
    }

    const blog = await getSingleBlogService(blogSlug, { mode: "admin" });

    res.status(StatusCodes.OK).json({
      success: true,
      data: transformBlogData(blog),
      message: null,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBlogController: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";
    const blogSlug = req.params["slug"] as string;

    if (!blogSlug) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, data: null, message: "Slug isn't provided" });
    }

    const currentTime = new Date().toISOString();
    const blog = await updateBlogService(blogSlug, userId, {
      ...req.body,
      updatedAt: currentTime,
    });

    if (!blog) {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ success: false, data: null, message: "Blog not found" });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: transformBlogData(blog),
      message: "Blog updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const deleteBlogController: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";
    const blogSlug = req.params["slug"] as string;

    if (!blogSlug) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, data: null, message: "Slug isn't provided" });
    }

    const blog = await deleteBlogService(blogSlug, userId);

    if (!blog) {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ success: false, data: null, message: "Blog not found" });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: null,
      message: "Blog deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const publishBlogController: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";
    const blogSlug = req.params["slug"] as string;

    if (!blogSlug) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, data: null, message: "Slug isn't provided" });
    }

    const currentTime = new Date().toISOString();
    const blog = await updateBlogService(blogSlug, userId, {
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

export const unpublishBlogController: RequestHandler = async (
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

    const blog = await updateBlogService(blogSlug, userId, {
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

export const archiveBlogController: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";
    const blogSlug = req.params["slug"] as string;

    if (!blogSlug) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, data: null, message: "Slug isn't provided" });
    }

    const blog = await updateBlogService(blogSlug, userId, {
      status: BLOG_STATUS.ARCHIVED,
      publishedAt: null,
    });

    if (!blog) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        data: null,
        message: "Blog shift to archive failed",
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: transformBlogData(blog),
      message: "Blog shifted to archive successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const unarchiveBlogController: RequestHandler = async (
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

    const blog = await updateBlogService(blogSlug, userId, {
      status: BLOG_STATUS.DRAFT,
      publishedAt: null,
    });

    if (!blog) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        data: null,
        message: "Blog removal from archive failed",
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: transformBlogData(blog),
      message: "Blog removed from archive successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const bookmarkBlogController: RequestHandler = async (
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

    await bookmarkToggleService(blogSlug, userId, true);

    res.status(StatusCodes.OK).json({
      success: true,
      data: null,
      message: "Blog bookmarked successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const unBookmarkBlogController: RequestHandler = async (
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

    await bookmarkToggleService(blogSlug, userId, false);

    res.status(StatusCodes.OK).json({
      success: true,
      data: null,
      message: "Blog un-bookmarked successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const reportBlogController: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";
    const blogSlug = req.params["slug"] as string;
    const reason = req.body.reason || "";

    if (!blogSlug) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, data: null, message: "Slug isn't provided" });
    }

    await reportBlogService(blogSlug, reason, userId);

    res.status(StatusCodes.OK).json({
      success: true,
      data: null,
      message: "Blog reported successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getReportedBlogListController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { blogs, pagination } = await getReportedBlogListService(req.query);

    const transformedBlogs = transformBlogsListData(blogs);
    return res
      .status(StatusCodes.OK)
      .json({ success: true, data: { blogs: transformedBlogs, pagination } });
  } catch (error) {
    next(error);
  }
};
