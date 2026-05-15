import { AppConfigs } from "@configs/env";
import { redisClient } from "@db/connection";
import { ErrorTypes } from "@shared/enums";
import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import jwt from "jsonwebtoken";

export const verifyJWTToken: RequestHandler = async (req, res, next) => {
  const token = req.headers["authorization"];
  const authError = {
    status: StatusCodes.UNAUTHORIZED,
    code: ErrorTypes.AuthenticationError,
    message: "Unauthorized access",
  };
  if (!token) {
    return next(authError);
  }
  try {
    const [schema, _token] = token.split(" ");
    if (schema === "Bearer") {
      const decoded = jwt.verify(_token, AppConfigs.JWT_SECRET) as {
        userId: string;
        jti: string;
        exp: number;
      };

      const isBlacklisted = await redisClient.get(
        `jwtBlacklist:${decoded.jti}`,
      );

      if (isBlacklisted === "1") {
        return next(authError);
      }

      req.userId = decoded.userId;
      req.jwtData = { jti: decoded.jti, exp: decoded.exp };
      next();
    } else {
      return next(authError);
    }
  } catch (error) {
    return next(authError);
  }
};
