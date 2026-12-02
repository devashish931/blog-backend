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
import { COOKIE_KEYS } from "@shared/enums";
import { AuthenticationError } from "@shared/error";
import { setAuthTokens } from "@shared/utils";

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
    const { accessToken, refreshToken, ...user } = await loginService(req.body);

    setAuthTokens(res, { accessToken, refreshToken });

    return res.status(StatusCodes.OK).json({
      success: true,
      data: user,
      message: "Login successful",
    });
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
    const refreshToken = req.cookies?.[COOKIE_KEYS.REFRESH_TOKEN];

    if (!refreshToken) {
      throw new AuthenticationError("Unauthorized access");
    }

    const {
      accessToken,
      refreshToken: newRefreshToken,
      ...data
    } = await accessTokenRefreshService({ refreshToken });

    setAuthTokens(res, { accessToken, refreshToken });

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
    setAuthTokens(res, { accessToken: "", refreshToken: "" });
    return res
      .status(StatusCodes.OK)
      .json({ success: true, data: null, message: "Logged out successfully" });
  } catch (error) {
    return next(error);
  }
};
