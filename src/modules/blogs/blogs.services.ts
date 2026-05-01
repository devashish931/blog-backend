import BlogsModel from '@db/models/blogs.model';
import { BLOG_STATUS, ErrorTypes } from '@shared/enums';
import { IBlog } from '@shared/types/blog';
import { sanitizeQuery } from '@shared/utils';
import { StatusCodes } from 'http-status-codes';

export const getBlogsService = async (
  options: Record<string, any>,
  onlyPublished: boolean = true,
) => {
  try {
    const {
      page = 1,
      sort = '-createdAt',
      limit = 100,
      ...restQuery
    } = sanitizeQuery({
      ...options,
      ...(onlyPublished ? { status: BLOG_STATUS.PUBLISHED } : {}),
    });

    const [blogs, totalEntries] = await Promise.all([
      BlogsModel.find({ ...restQuery })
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
      message: 'Error fetching blogs',
      description: error,
    };
  }
};

export const getSingleBlogService = async (slug: string, userId?: string) => {
  try {
    console.log('user data', { slug, userId });

    return await BlogsModel.findOne({
      slug,
      ...(userId ? { createdBy: userId } : { status: BLOG_STATUS.PUBLISHED }),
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
