import UsersModel from "@db/models/users.model";
import jwt from "jsonwebtoken";
import { AppConfigs } from "@configs/env";
import { redisClient } from "@db/connection";
import { getRemainingTimeInSeconds } from "@shared/utils";
import { AuthenticationError } from "@shared/error";
import crypto from "crypto";
import { transformUserData } from "@shared/transform";
import { IUser } from "@shared/types/auth";
import BlogsModel from "@db/models/blogs.model";
import { BLOG_STATUS } from "@shared/enums";

export const changePasswordService = async (
  {
    currentPassword,
    newPassword,
  }: { currentPassword: string; newPassword: string },
  userId: string,
  jwtData: { jti: string; exp: number } | null,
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

export const updateMyInfoService = async (
  userId: string,
  updateData: Partial<IUser>,
) => {
  const user = await UsersModel.findOneAndUpdate(
    {
      _id: userId,
    },
    updateData,
    { password: false, new: true },
  );

  return { ...transformUserData(user) };
};

export const getMyStatsService = async (userId: string) => {
  const baseFilter = { createdBy: userId as any };
  const [all, published, archived, draft] = await Promise.all([
    BlogsModel.countDocuments(baseFilter),
    BlogsModel.countDocuments({ ...baseFilter, status: BLOG_STATUS.PUBLISHED }),
    BlogsModel.countDocuments({ ...baseFilter, status: BLOG_STATUS.ARCHIVED }),
    BlogsModel.countDocuments({ ...baseFilter, status: BLOG_STATUS.DRAFT }),
  ]);

  return {
    blogs: { all, published, archived, draft },
  };
};
