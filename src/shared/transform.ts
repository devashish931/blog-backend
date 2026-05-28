import { Document } from "mongoose";
import { IBlog } from "./types/blog";
import { IUser } from "./types/auth";

export const transformBlogData = (
  blog: Document<IBlog> | Record<string, any> | null,
) => {
  if (!blog) return null;
  const blogObj = blog.toObject ? blog.toObject() : blog;

  const { _id, __v, ...restBlog } = blogObj;
  return restBlog;
};

export const transformBlogsListData = (blogs: Record<string, any>[]) => {
  return blogs.map(transformBlogData);
};

export const transformUserData = (
  user: Document<IUser> | Record<string, any> | null,
) => {
  if (!user) return null;
  const blogObj = user.toObject ? user.toObject() : user;

  const { _id, __v, ...restBlog } = blogObj;
  return restBlog;
};
