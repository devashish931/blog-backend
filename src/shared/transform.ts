import { Document, HydratedDocument } from "mongoose";
import { IBlog } from "./types/blog";
import { IUser, IUserResponse } from "./types/auth";
import { ICategory } from "./types/category";
import { USER_ROLES } from "./enums";

export const transformBlogData = (
  blog: Document<IBlog> | Record<string, any> | null,
) => {
  if (!blog) return null;
  const blogObj = blog.toObject ? blog.toObject() : blog;

  const {
    _id,
    __v,
    category,
    createdBy,
    updatedBy,
    tags = [],
    ...restBlog
  } = blogObj;

  return {
    ...restBlog,
    tags,
    category: transformCategoryData(category),
    author: transformUserData(createdBy),
  };
};

export const transformCategoryData = (
  category: Document<ICategory> | Record<string, any> | null,
) => {
  if (!category) return null;
  const categoryObj = category.toObject ? category.toObject() : category;

  const { _id, __v, ...restData } = categoryObj;
  return restData;
};

export const transformBlogsListData = (blogs: Record<string, any>[]) => {
  return blogs.map(transformBlogData);
};

export const transformCategoryListData = (
  categories: Record<string, any>[],
) => {
  return categories.map(transformCategoryData);
};

export const transformUserListData = (users: HydratedDocument<IUser>[]) => {
  return users.map(transformCategoryData);
};

export const transformUserData = (
  user: HydratedDocument<IUser> | null,
): IUserResponse | null => {
  if (!user) return null;
  const userObj = user.toObject ? user.toObject() : user;

  const { _id, __v, password, refreshTokenHash, bookmarks, role, ...restUser } =
    userObj as Record<string, any>;

  const isAdmin = role === USER_ROLES.ADMIN;

  return {
    ...restUser,
    ...(isAdmin ? { role } : {}),
    bookmarks: bookmarks
      ? ((bookmarks as Array<Partial<IBlog>>)
          .map((b) => b.slug)
          .filter(Boolean) as string[])
      : [],
  } as IUserResponse;
};
