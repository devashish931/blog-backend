import BlogsModel from "@db/models/blogs.model";
import { BLOG_STATUS, ErrorTypes } from "@shared/enums";
import { IBlog } from "@shared/types/blog";
import { sanitizeQuery } from "@shared/utils";
import { StatusCodes } from "http-status-codes";
import { nanoid } from "nanoid";
import slugify from "slugify";

export const getUserBlogsService = async (
  userId: string,
  options: Record<string, any>,
) => {
  try {
    return await BlogsModel.find({
      createdBy: userId,
      ...sanitizeQuery(options),
    });
  } catch (error) {
    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: "Error fetching blogs",
      description: error,
    };
  }
};

export const createUserBlogService = async (blog: IBlog, userId: string) => {
  try {
    let isSlugUnique = false;
    let slug = slugify(blog.title);

    while (!isSlugUnique) {
      const _blog = await BlogsModel.findOne({ slug });
      if (!_blog) {
        isSlugUnique = true;
      } else {
        slug = slugify(`${blog.title}-${nanoid(4)}`);
      }
    }
    return await BlogsModel.create({
      ...blog,
      slug,
      status: BLOG_STATUS.DRAFT,
      createdBy: userId,
    });
  } catch (error) {
    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: "Error fetching blogs",
      description: error,
    };
  }
};
