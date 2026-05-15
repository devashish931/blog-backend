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
      message: "Error fetching blogs",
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
      status: BLOG_STATUS.DRAFT,
      createdBy: userId as any,
    });
  } catch (error) {
    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: "Error creating blog",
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
    const filters: QueryFilter<IBlog> = { slug, createdBy: userId as any };
    return await BlogsModel.findOneAndUpdate(filters, updateData, {
      new: true,
    });
  } catch (error) {
    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: "Blog update failed",
      description: error,
    };
  }
};

export const changePasswordService = async (
  {
    currentPassword,
    newPassword,
  }: { currentPassword: string; newPassword: string },
  userId: string,
  jwtData: { jti: string; exp: number } | null, // The jti of the current token, used to invalidate it after password change
) => {
  try {
    const user = await UsersModel.findOne({
      _id: userId,
    });

    const isCurrentPasswordValid =
      user && (await user.isValidPassword(currentPassword));

    if (!isCurrentPasswordValid) {
      throw {
        success: false,
        status: StatusCodes.UNAUTHORIZED,
        code: ErrorTypes.AuthenticationError,
        message: "Current password is incorrect",
      };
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
  } catch (error: any) {
    if (error?.status) throw error;
    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: "Error changing password",
      description: error,
    };
  }
};
