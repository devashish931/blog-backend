import { NextFunction, Request, Response } from "express";

import { loginUser, registerUser } from "./auth.service";
import { StatusCodes } from "http-status-codes";

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    await registerUser(req.body);
    return res.status(StatusCodes.CREATED).json({
      success: true,
      data: null,
      message: "User registered successfully",
    });
  } catch (error) {
    return next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = await loginUser(req.body);
    return res
      .status(StatusCodes.OK)
      .json({ success: true, data: user, message: "Log in successful" });
  } catch (error) {
    return next(error);
  }
};
