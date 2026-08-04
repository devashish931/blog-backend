import UsersModel from "@db/models/users.model";
import jwt from "jsonwebtoken";
import { AppConfigs } from "@configs/env";
import { redisClient } from "@db/connection";
import { getRemainingTimeInSeconds, sanitizeQuery } from "@shared/utils";
import { AuthenticationError, ValidationError } from "@shared/error";
import crypto from "crypto";
import { transformUserData, transformUserListData } from "@shared/transform";
import { IUser } from "@shared/types/auth";
import BlogsModel from "@db/models/blogs.model";
import { BLOG_STATUS, Collections } from "@shared/enums";
import { deleteFileService } from "@modules/upload/upload.services";
import { HydratedDocument, QueryFilter } from "mongoose";
import ReportedModel from "@db/models/reported.model";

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
  const refreshToken = jwt.sign(
    { userId, jti: crypto.randomUUID() },
    AppConfigs.JWT_SECRET,
    {
      expiresIn: "30D",
    },
  );
  user.refreshTokenHash = refreshToken;
  user.password = newPassword;

  await user.save();

  const accessToken = jwt.sign(
    { userId, email: user?.email, role: user?.role, jti: crypto.randomUUID() },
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
  return { accessToken, refreshToken };
};

export const getMyInfoService = async (userId: string) => {
  const user = await UsersModel.findOne(
    {
      _id: userId,
    },
    { password: false },
    { populate: { path: "bookmarks", select: ["slug"] } },
  );

  return { ...transformUserData(user) };
};

export const getUserInfoService = async (username: string) => {
  const user = await UsersModel.findOne(
    { username },
    { password: false },
    { populate: { path: "bookmarks", select: ["slug"] } },
  );

  return { ...transformUserData(user) };
};

export const userListService = async (options: Record<string, any>) => {
  const {
    page = 1,
    sort = { createdAt: -1 },
    limit = 50,
    search = "",
  } = sanitizeQuery({ ...options }, {}, "name");
  const filters: QueryFilter<IUser> = {};

  if (search) {
    const pattern = new RegExp(search, "i");
    filters.$or = [
      { name: { $regex: pattern } },
      { username: { $regex: pattern } },
    ];
  }

  const [users, totalEntries] = [
    await UsersModel.find(
      filters,
      { password: false },
      { populate: { path: "bookmarks", select: ["slug"] } },
    )
      .sort(sort)
      .collation({ locale: "en", strength: 2 })
      .skip((page - 1) * limit)
      .limit(limit),
    await UsersModel.countDocuments(filters),
  ];

  const totalPages = Math.ceil(totalEntries / limit);

  return {
    users: transformUserListData(users),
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

export const updateMyInfoService = async (
  userId: string,
  updateData: Partial<IUser>,
) => {
  let prevAvatarPublicId: string | undefined;
  if (updateData.avatar) {
    const prev = await UsersModel.findById(userId, { avatar: 1 });
    prevAvatarPublicId = prev?.avatar?.publicId;
  }

  const user = await UsersModel.findOneAndUpdate({ _id: userId }, updateData, {
    after: true,
  });

  if (prevAvatarPublicId) {
    await deleteFileService(prevAvatarPublicId);
  }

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

export const reportUserService = async (
  username: string,
  reason: string,
  userId: string,
) => {
  const targetUser = await UsersModel.findOne({ username }, { _id: 1 });
  if (!targetUser?._id) {
    throw new ValidationError("User with the given username doesn't exist", []);
  }

  const isUserReported = await ReportedModel.findOne(
    { target: Collections.Users, targetId: targetUser._id, reporterId: userId },
    {
      _id: 0,
    },
  );
  if (isUserReported) {
    throw new ValidationError("User already reported", []);
  } else {
    return await ReportedModel.create({
      target: Collections.Users,
      targetId: targetUser._id,
      reporterId: userId,
      reason: reason || "Not Defined",
    });
  }
};

export const getReportedUserListService = async (
  options: Record<string, any>,
) => {
  const {
    page = 1,
    limit = 50,
    search = "",
  } = sanitizeQuery({ ...options }, {}, "name");

  const filters: Record<string, any> = {};

  if (search) {
    const pattern = new RegExp(search, "i");
    filters.$or = [
      { "user.name": { $regex: pattern } },
      { "user.username": { $regex: pattern } },
    ];
  }

  const [{ users, metadata }] = await ReportedModel.aggregate([
    { $match: { target: Collections.Users } },
    {
      $group: {
        _id: "$targetId",
        reportCount: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: Collections.Users,
        localField: "_id",
        foreignField: "_id",
        as: "user",
      },
    },
    {
      $unwind: "$user",
    },
    {
      $match: filters,
    },
    {
      $facet: {
        users: [
          { $sort: { reportCount: -1 } },
          { $skip: (page - 1) * limit },
          { $limit: limit },
        ],
        metadata: [
          {
            $count: "total",
          },
        ],
      },
    },
  ]);
  const totalEntries = metadata[0]?.total;
  const totalPages = Math.ceil(totalEntries / limit);

  return {
    users: transformUserListData(
      users.map(({ user, ...rest }: { user: IUser }) => ({
        ...rest,
        ...user,
      })),
    ),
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
