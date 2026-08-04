import { RequestHandler } from "express";
import { getAdminStatsService } from "./admin.service";
import { StatusCodes } from "http-status-codes";

export const getAdminStatsController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const data = await getAdminStatsService();

    res.status(StatusCodes.OK).json({
      success: true,
      data,
      message: "Admin stats fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};
