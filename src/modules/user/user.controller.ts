import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { changePasswordService, getMyInfoService } from "./user.services";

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
