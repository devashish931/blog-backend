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
    const {
      page = 1,
      sort = "-createdAt",
      limit = 100,
      ...restQuery
    } = sanitizeQuery(options);

    const [blogs, totalEntries] = await Promise.all([
      BlogsModel.find({
        createdBy: userId,
        ...restQuery,
      })
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit),
      BlogsModel.countDocuments(restQuery),
    ]);
    const totalPages = Math.ceil(totalEntries / limit);

    return {
      blogs,
      pagination: {
        total: totalEntries,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        currentPage: page,
        limit,
      },
    };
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
      status: BLOG_STATUS.PUBLISHED,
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
