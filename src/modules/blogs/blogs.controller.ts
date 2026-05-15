import { RequestHandler } from "express";
import { getBlogsService, getSingleBlogService } from "./blogs.services";
import { StatusCodes } from "http-status-codes";
import { transformBlogData, transformBlogsListData } from "@shared/transform";

export const getBlogListController: RequestHandler = async (req, res, next) => {
  try {
    const options = req.query || {};

    const { blogs, pagination } = await getBlogsService(options);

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
