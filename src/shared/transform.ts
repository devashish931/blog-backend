import { Document } from "mongoose";
import { IBlog } from "./types/blog";
import { IUser } from "./types/auth";
import { ICategory } from "./types/category";

export const transformBlogData = (
  blog: Document<IBlog> | Record<string, any> | null,
) => {
  if (!blog) return null;
  const blogObj = blog.toObject ? blog.toObject() : blog;

  const { _id, __v, ...restBlog } = blogObj;
  return restBlog;
};

export const transformCategoryData = (
  category: Document<ICategory> | Record<string, any> | null,
) => {
  if (!category) return null;
  const categoryObj = category.toObject ? category.toObject() : category;

  const { _id, __v, ...restCategory } = categoryObj;
  return restCategory;
};

export const transformBlogsListData = (blogs: Record<string, any>[]) => {
  return blogs.map(transformBlogData);
};

export const transformCategoryListData = (
  categories: Record<string, any>[],
) => {
  return categories.map(transformCategoryData);
};

export const transformUserData = (
  user: Document<IUser> | Record<string, any> | null,
) => {
  if (!user) return null;
  const blogObj = user.toObject ? user.toObject() : user;

  const { _id, __v, ...restBlog } = blogObj;
  return restBlog;
};
