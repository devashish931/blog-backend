import { NextFunction, Request, Response } from "express";

import { loginService, OTPSendService, registerService } from "./auth.service";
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
