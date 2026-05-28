import UsersModel from "@db/models/users.model";
import BlogsModel from "@db/models/blogs.model";
import {
  getBlogsService,
  getSingleBlogService,
} from "@modules/blogs/blogs.services";
import { BLOG_STATUS, ErrorTypes } from "@shared/enums";
import { IBlog } from "@shared/types/blog";
import { StatusCodes } from "http-status-codes";
import { nanoid } from "nanoid";
import slugify from "slugify";
import jwt from "jsonwebtoken";
import { AppConfigs } from "@configs/env";
import { QueryFilter } from "mongoose";
import { redisClient } from "@db/connection";
import { getRemainingTimeInSeconds } from "@shared/utils";
import { AuthenticationError } from "@shared/error";
import crypto from "crypto";
import { transformUserData } from "@shared/transform";

export const getUserBlogsService = async (
  userId: string,
  options: Record<string, any>,
) => {
  return getBlogsService({ ...options, createdBy: userId }, false);
};

export const getUserSingleBlogService = async (
  slug: string,
  userId: string,
) => {
  return getSingleBlogService(slug, userId);
};

export const deleteUserBlogService = async (slug: string, userId: string) => {
  const isUserOwner = !!(await getSingleBlogService(slug, userId));
  if (!isUserOwner) {
    throw new AuthenticationError("You are not authorized to delete this blog");
  }

  return await BlogsModel.findOneAndDelete({ slug, createdBy: userId as any });
};

export const createUserBlogService = async (blog: IBlog, userId: string) => {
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

export const updateUserBlogService = async (
  slug: string,
  userId: string,
  updateData: Partial<IBlog>,
) => {
  const filters: QueryFilter<IBlog> = { slug, createdBy: userId as any };
  return await BlogsModel.findOneAndUpdate(
    filters,
    { ...updateData, updatedBy: userId as any },
    {
      new: true,
    },
  );
};

export const changePasswordService = async (
  {
    currentPassword,
    newPassword,
  }: { currentPassword: string; newPassword: string },
  userId: string,
  jwtData: { jti: string; exp: number } | null, // The jti of the current token, used to invalidate it after password change
) => {
  const user = await UsersModel.findOne({
    _id: userId,
  });

  const isCurrentPasswordValid =
    user && (await user.isValidPassword(currentPassword));

  if (!isCurrentPasswordValid) {
    throw new AuthenticationError("Current password is incorrect");
  }

  user.password = newPassword;

  await user.save();

  const token = jwt.sign(
    { userId, email: user?.email, jti: crypto.randomUUID() },
    AppConfigs.JWT_SECRET,
    {
      expiresIn: "1h",
    },
  );

  if (jwtData) {
    await redisClient.set(`jwtBlacklist:${jwtData.jti}`, "1", {
      expiration: {
        value: getRemainingTimeInSeconds(jwtData.exp),
        type: "EX",
      },
    });
  }
  return { token };
};

export const getMyInfoService = async (userId: string) => {
  const user = await UsersModel.findOne(
    {
      _id: userId,
    },
    { password: false },
  );

  return { ...transformUserData(user) };
};
