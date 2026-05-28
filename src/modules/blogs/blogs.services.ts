import BlogsModel from "@db/models/blogs.model";
import { BLOG_STATUS } from "@shared/enums";
import { IBlog } from "@shared/types/blog";
import { sanitizeQuery } from "@shared/utils";
import { AuthenticationError } from "@shared/error";
import { QueryFilter } from "mongoose";
import { nanoid } from "nanoid";
import slugify from "slugify";

export const getBlogsService = async (
  options: Record<string, any>,
  onlyPublished: boolean = true,
) => {
  const {
    page = 1,
    sort = "-createdAt",
    limit = 50,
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
};

export const getSingleBlogService = async (slug: string, userId?: string) => {
  const filters: QueryFilter<IBlog> = { slug };

  if (userId) {
    filters.createdBy = userId as any;
  } else {
    filters.status = BLOG_STATUS.PUBLISHED;
  }

  return await BlogsModel.findOne(filters);
};

export const createBlogService = async (blog: IBlog, userId: string) => {
  let isSlugUnique = false;
  let slug = slugify(blog.title, { lower: true });

  while (!isSlugUnique) {
    const _blog = await BlogsModel.findOne({ slug });
    if (!_blog) {
      isSlugUnique = true;
    } else {
      slug = slugify(`${blog.title}-${nanoid(4)}`, { lower: true });
    }
  }
  return await BlogsModel.create({
    ...blog,
    slug,
    status: BLOG_STATUS.DRAFT,
    createdBy: userId as any,
  });
};

export const updateBlogService = async (
  slug: string,
  userId: string,
  updateData: Partial<IBlog>,
) => {
  const filters: QueryFilter<IBlog> = { slug, createdBy: userId as any };
  return await BlogsModel.findOneAndUpdate(
    filters,
    { ...updateData, updatedBy: userId as any },
    { new: true },
  );
};

export const deleteBlogService = async (slug: string, userId: string) => {
  const isUserOwner = !!(await getSingleBlogService(slug, userId));
  if (!isUserOwner) {
    throw new AuthenticationError("You are not authorized to delete this blog");
  }
  return await BlogsModel.findOneAndDelete({ slug, createdBy: userId as any });
};
