import { NextFunction, Request, Response } from "express";

import {
  accessTokenRefreshService,
  forgotPasswordService,
  loginService,
  logoutService,
  OTPSendService,
  registerService,
  resetPasswordService,
} from "./auth.service";
import { StatusCodes } from "http-status-codes";

export const registerController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    await registerService(req.body);
    return res.status(StatusCodes.CREATED).json({
      success: true,
      data: null,
      message: "User registered successfully",
    });
  } catch (error) {
    return next(error);
  }
};

export const loginController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = await loginService(req.body);
    return res
      .status(StatusCodes.OK)
      .json({ success: true, data: user, message: "Log in successful" });
  } catch (error) {
    return next(error);
  }
};

export const OTPSendController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await OTPSendService(req.body);
    return res
      .status(StatusCodes.OK)
      .json({ success: true, data, message: "OTP sent" });
  } catch (error) {
    return next(error);
  }
};

export const forgotPasswordController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await forgotPasswordService(req.body);
    return res.status(StatusCodes.OK).json({
      success: true,
      data,
      message: "If Email registered, Password reset link sent.",
    });
  } catch (error) {
    return next(error);
  }
};

export const resetPasswordController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await resetPasswordService(req.body);
    return res.status(StatusCodes.OK).json({
      success: true,
      data,
      message: "Password reset successful.",
    });
  } catch (error) {
    return next(error);
  }
};

export const accessTokenRefreshController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await accessTokenRefreshService(req.body);
    return res.status(StatusCodes.OK).json({
      success: true,
      data,
      message: "Access token refresh successful.",
    });
  } catch (error) {
    return next(error);
  }
};

export const logoutController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.userId || "";
    await logoutService(userId, req.jwtData || null);
    return res
      .status(StatusCodes.OK)
      .json({ success: true, data: null, message: "Logged out successfully" });
  } catch (error) {
    return next(error);
  }
};
