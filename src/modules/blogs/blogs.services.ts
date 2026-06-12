import BlogsModel from "@db/models/blogs.model";
import UsersModel from "@db/models/users.model";
import { BLOG_STATUS } from "@shared/enums";
import { IBlog, IBlogBody } from "@shared/types/blog";
import { resolveCategoryId, sanitizeQuery } from "@shared/utils";
import { AuthenticationError, ValidationError } from "@shared/error";
import { QueryFilter, Types } from "mongoose";
import { nanoid } from "nanoid";
import slugify from "slugify";
import CategoryModel from "@db/models/categories.model";
import PendingUploadModel from "@db/models/uploads.model";

const buildEmptyResult = (page: number, limit: number) => ({
  blogs: [],
  pagination: {
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
    currentPage: page,
    limit,
  },
});

export const getBlogsService = async (
  options: Record<string, any>,
  onlyPublished: boolean = true,
) => {
  const {
    page = 1,
    sort = { createdAt: -1 },
    limit = 50,
    search = "",
    createdBy,
    author,
    category,
    dateRange,
    status,
  } = sanitizeQuery(
    { ...options },
    {
      status: { type: "string" },
      createdBy: { type: "string" },
      author: { type: "string" },
      category: { type: "string" },
      dateRange: { type: "string" },
    },
    "title",
  );

  const [authorDoc, categoryDoc] = await Promise.all([
    author ? UsersModel.findOne({ username: author }, { _id: 1 }) : null,
    category ? CategoryModel.findOne({ slug: category }, { _id: 1 }) : null,
  ]);

  if (author && !authorDoc) return buildEmptyResult(page, limit);
  if (category && !categoryDoc) return buildEmptyResult(page, limit);

  const filters: Record<string, any> = {};
  if (onlyPublished) {
    filters.status = BLOG_STATUS.PUBLISHED;
  } else if (status) {
    filters.status = status;
  }
  if (search) {
    const pattern = new RegExp(search, "i");
    filters.$or = [
      { title: { $regex: pattern } },
      { content: { $regex: pattern } },
    ];
  }
  if (createdBy) {
    filters.createdBy = new Types.ObjectId(createdBy);
  } else if (authorDoc) {
    filters.createdBy = authorDoc._id;
  }
  if (categoryDoc) filters.category = categoryDoc._id;

  if (dateRange) {
    filters.createdAt = dateRange;
  }

  const [blogs, totalEntries] = await Promise.all([
    BlogsModel.find(filters)
      .sort(sort)
      .collation({ locale: "en", strength: 2 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate(["createdBy", "category"]),
    BlogsModel.countDocuments(filters),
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

  return await BlogsModel.findOne(
    filters,
    {},
    { populate: ["category", "createdBy"] },
  );
};

export const createBlogService = async (blog: IBlogBody, userId: string) => {
  let isSlugUnique = false;
  let slug = slugify(blog.title, {
    lower: true,
    trim: true,
    remove: /[*+~.()'"!:@]/g,
  });

  while (!isSlugUnique) {
    const _blog = await BlogsModel.findOne({ slug });
    if (!_blog) {
      isSlugUnique = true;
    } else {
      slug = slugify(`${blog.title}-${nanoid(4)}`, {
        lower: true,
        trim: true,
        remove: /[*+~.()'"!:@]/g,
      });
    }
  }
  const { category, ...restBlog } = blog;
  const categoryId = await resolveCategoryId(category);

  const newBlog = await BlogsModel.create({
    ...restBlog,
    category: categoryId as any,
    slug,
    status: BLOG_STATUS.DRAFT,
    createdBy: userId as any,
  });

  if (newBlog?.coverImage?.publicId) {
    await PendingUploadModel.findOneAndDelete({
      publicId: newBlog.coverImage.publicId,
    });
  }
  return newBlog;
};

export const updateBlogService = async (
  slug: string,
  userId: string,
  updateData: Partial<IBlog>,
) => {
  const filters: QueryFilter<IBlog> = { slug, createdBy: userId as any };

  const _updateData = { ...updateData };
  if (_updateData?.category) {
    _updateData.category = await resolveCategoryId(
      _updateData?.category as unknown as string,
    );
  }

  const updatedBlog = await BlogsModel.findOneAndUpdate(
    filters,
    { ..._updateData, updatedBy: userId as any },
    { new: true },
  );

  if (_updateData?.coverImage?.publicId) {
    await PendingUploadModel.findOneAndDelete({
      publicId: _updateData.coverImage.publicId,
    });
  }

  return updatedBlog;
};

export const bookmarkToggleService = async (
  slug: string,
  userId: string,
  bookmark: boolean,
) => {
  const blog = await BlogsModel.findOne({ slug }, { _id: 1 });
  if (!blog?._id) {
    throw new ValidationError("Blog with the given slug doesn't exist", []);
  }

  const user = await UsersModel.findById(userId, {
    bookmarks: 1,
    _id: 0,
  });
  const isBookmarked = user?.bookmarks?.some((id: Types.ObjectId) =>
    id.equals(blog._id),
  );
  if (bookmark === isBookmarked) {
    throw new ValidationError(
      `Blog is already ${bookmark ? "bookmarked" : "un-bookmarked"}`,
      [],
    );
  }
  return await UsersModel.findByIdAndUpdate(userId, {
    [bookmark ? "$addToSet" : "$pull"]: { bookmarks: blog._id },
  });
};

export const deleteBlogService = async (slug: string, userId: string) => {
  const isUserOwner = !!(await getSingleBlogService(slug, userId));
  if (!isUserOwner) {
    throw new AuthenticationError("You are not authorized to delete this blog");
  }
  return await BlogsModel.findOneAndDelete({ slug, createdBy: userId as any });
};
