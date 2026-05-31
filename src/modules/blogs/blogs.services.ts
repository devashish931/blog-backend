import BlogsModel from "@db/models/blogs.model";
import UsersModel from "@db/models/users.model";
import { BLOG_STATUS, Collections } from "@shared/enums";
import { IBlog, IBlogBody } from "@shared/types/blog";
import { parseSortString, sanitizeQuery } from "@shared/utils";
import { AuthenticationError, ValidationError } from "@shared/error";
import { PipelineStage, QueryFilter, Types } from "mongoose";
import { nanoid } from "nanoid";
import slugify from "slugify";
import CategoryModel from "@db/models/categories.model";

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
    sort = "-createdAt",
    limit = 50,
    search = "",
    createdBy,
    author,
    category,
    status,
  } = sanitizeQuery(
    { ...options },
    {
      status: { type: "string" },
      createdBy: { type: "string" },
      author: { type: "string" },
      category: { type: "string" },
    },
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

  const pipeline: PipelineStage[] = [
    { $match: filters },
    {
      $facet: {
        data: [
          { $sort: parseSortString(sort) },
          { $skip: (page - 1) * limit },
          { $limit: limit },
          // Population runs only on the page slice, not the full result set
          {
            $lookup: {
              from: Collections.Users,
              localField: "createdBy",
              foreignField: "_id",
              as: "createdBy",
            },
          },
          { $unwind: { path: "$createdBy", preserveNullAndEmptyArrays: true } },
          {
            $lookup: {
              from: Collections.Categories,
              localField: "category",
              foreignField: "_id",
              as: "category",
            },
          },
          { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
        ],
        totalEntries: [{ $count: "count" }],
      },
    },
  ];

  const [result] = await BlogsModel.aggregate(pipeline);
  const blogs = result?.data ?? [];
  const totalEntries = result?.totalEntries?.[0]?.count ?? 0;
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
  let slug = slugify(blog.title, { lower: true });

  while (!isSlugUnique) {
    const _blog = await BlogsModel.findOne({ slug });
    if (!_blog) {
      isSlugUnique = true;
    } else {
      slug = slugify(`${blog.title}-${nanoid(4)}`, { lower: true });
    }
  }
  const { category, ...restBlog } = blog;
  const categoryDoc = await CategoryModel.findOne({
    slug: category as string,
    // isActive: true,
  });
  if (!categoryDoc) {
    throw new ValidationError("Selected category is invalid", []);
  }
  return await BlogsModel.create({
    ...restBlog,
    category: categoryDoc._id as any,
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
