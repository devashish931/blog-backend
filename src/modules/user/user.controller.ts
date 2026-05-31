import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import {
  changePasswordService,
  getMyInfoService,
  getMyStatsService,
  updateMyInfoService,
} from "./user.services";

export const changePasswordController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const userId = req.userId || "";
    const jwtData = req.jwtData || null;

    const data = await changePasswordService(req.body, userId, jwtData);

    res.status(StatusCodes.OK).json({
      success: true,
      data,
      message: "Password changed successfully",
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

export const getMyStatsController: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.userId || "";
    const stats = req?.params?.stats === "1";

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
