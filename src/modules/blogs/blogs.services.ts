import BlogsModel from "@db/models/blogs.model";
import { BLOG_STATUS, ErrorTypes } from "@shared/enums";
import { IBlog } from "@shared/types/blog";
import { StatusCodes } from "http-status-codes";

export const getBlogsService = async () => {
  try {
    return await BlogsModel.find({ status: BLOG_STATUS.PUBLISHED });
  } catch (error) {
    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: "Error fetching blogs",
      description: error,
    };
  }
};

export const getSingleBlogService = async (slug: string) => {
  try {
    return await BlogsModel.findOne({ status: BLOG_STATUS.PUBLISHED, slug });
  } catch (error) {
    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: "Error fetching blogs",
      description: error,
    };
  }
};
