import BlogsModel from "@db/models/blogs.model";
import { ErrorTypes } from "@shared/enums";
import { IBlog } from "@shared/types/blog";
import { StatusCodes } from "http-status-codes";

export const getBlogsService = async (userId: string) => {
  try {
    return await BlogsModel.find({ createdBy: userId });
  } catch (error) {
    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: "Error fetching blogs",
      description: error,
    };
  }
};

export const createBlogService = async (blog: IBlog, userId: string) => {
  try {
    return await BlogsModel.create({ ...blog, createdBy: userId });
  } catch (error) {
    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: "Error fetching blogs",
      description: error,
    };
  }
};
