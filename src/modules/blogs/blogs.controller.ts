import { RequestHandler } from 'express';
import { getBlogsService, getSingleBlogService } from './blogs.services';
import { StatusCodes } from 'http-status-codes';
import { sanitizeQuery } from '@shared/utils';

export const getBlogListController: RequestHandler = async (req, res, next) => {
  try {
    const options = req.query || {};

    const { blogs, pagination } = await getBlogsService(options);
    if (!blogs.length)
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ success: false, data: [], message: 'Blogs not found' });
    const transformedBlogs = blogs.map(({ title, content, status, slug }) => ({
      title,
      content,
      slug,
      status,
    }));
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
    const slugParam = req.params['slug'] as string;

    if (!slugParam)
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, data: null, message: "Slug isn't provided" });
    const blog = await getSingleBlogService(slugParam);

    if (!blog)
      return res
        .status(StatusCodes.NOT_FOUND)
        .json({ success: false, data: null, message: 'Blog not found' });
    const { _id, __v, ...restBlog } = blog?.toObject() || {};
    return res.status(StatusCodes.OK).json({ success: true, data: restBlog });
  } catch (error) {
    next(error);
  }
};
