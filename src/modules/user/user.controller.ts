import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import {
  changePasswordService,
  getMyInfoService,
  getMyStatsService,
  getReportedUserListService,
  getUserInfoService,
  reportUserService,
  updateMyInfoService,
  userListService,
} from "./user.services";
import { transformUserListData } from "@shared/transform";
import { setAuthTokens } from "@shared/utils";

export const changePasswordController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const userId = req.userId || "";
    const jwtData = req.jwtData || null;

    const { accessToken, refreshToken } = await changePasswordService(
      req.body,
      userId,
      jwtData,
    );
    setAuthTokens(res, { accessToken, refreshToken });

    res.status(StatusCodes.OK).json({
      success: true,
      data: {},
      message: "Password changed successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const userListController: RequestHandler = async (req, res, next) => {
  try {
    const data = await userListService(req.query);

    res.status(StatusCodes.OK).json({
      success: true,
      data,
      message: "Users fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getMyInfoController: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";
    const stats = req?.params?.stats === "1";

    const data = await getMyInfoService(userId);

    res.status(StatusCodes.OK).json({
      success: true,
      data,
      message: "User Info fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getUserInfoController: RequestHandler = async (req, res, next) => {
  try {
    const username = req.params["username"] as string;

    const data = await getUserInfoService(username);

    res.status(StatusCodes.OK).json({
      success: true,
      data,
      message: "User Info fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getMyStatsController: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";

    const data = await getMyStatsService(userId);

    res.status(StatusCodes.OK).json({
      success: true,
      data,
      message: "User stats fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const updateMyInfoController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const userId = req.userId || "";
    const updateData = req.body || {};

    const data = await updateMyInfoService(userId, updateData);

    res.status(StatusCodes.OK).json({
      success: true,
      data,
      message: "User Info updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const reportUserController: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";
    const targetUsername = req.params["username"] as string;
    const reason = req.body.reason || "";

    if (!targetUsername) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, data: null, message: "Slug isn't provided" });
    }

    await reportUserService(targetUsername, reason, userId);

    res.status(StatusCodes.OK).json({
      success: true,
      data: null,
      message: "User reported successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getReportedUserListController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { users, pagination } = await getReportedUserListService(req.query);

    const transformedUsers = transformUserListData(users);
    return res
      .status(StatusCodes.OK)
      .json({ success: true, data: { users: transformedUsers, pagination } });
  } catch (error) {
    next(error);
  }
};
