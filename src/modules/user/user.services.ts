import BlogsModel from '@db/models/blogs.model';
import {
  getBlogsService,
  getSingleBlogService,
} from '@modules/blogs/blogs.services';
import { BLOG_STATUS, ErrorTypes } from '@shared/enums';
import { IBlog } from '@shared/types/blog';
import { StatusCodes } from 'http-status-codes';
import { nanoid } from 'nanoid';
import slugify from 'slugify';

export const getUserBlogsService = async (
  userId: string,
  options: Record<string, any>,
) => {
  try {
    return getBlogsService({ ...options, createdBy: userId }, false);
  } catch (error) {
    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: 'Error fetching blogs',
      description: error,
    };
  }
};

export const getUserSingleBlogService = async (
  slug: string,
  userId: string,
) => {
  try {
    return getSingleBlogService(slug, userId);
  } catch (error) {
    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: 'Error fetching blogs',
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
      message: 'Error fetching blog',
      description: error,
    };
  }
};

export const updateUserBlogService = async (
  slug: string,
  userId: string,
  updateData: Partial<IBlog>,
) => {
  try {
    return await BlogsModel.findOneAndUpdate(
      { slug, createdBy: userId },
      updateData,
      {
        new: true,
      },
    );
  } catch (error) {
    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: 'Blog update failed',
      description: error,
    };
  }
};
