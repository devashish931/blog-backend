import { AppConfigs } from "@configs/env";
import { redisClient } from "@db/connection";
import UsersModel from "@db/models/users.model";
import { USER_ROLES } from "@shared/enums";
import { AuthenticationError, AuthorizationError } from "@shared/error";
import { RequestHandler } from "express";
import jwt from "jsonwebtoken";

export const verifyJWTToken: RequestHandler = async (req, res, next) => {
  const token = req.headers["authorization"];
  const authError = new AuthenticationError("Unauthorized access");
  if (!token) {
    return next(authError);
  }
  try {
    const [schema, _token] = token.split(" ");
    if (schema === "Bearer") {
      const decoded = jwt.verify(_token, AppConfigs.JWT_SECRET) as {
        userId: string;
        role: string;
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
      req.role = decoded.role;
      req.jwtData = { jti: decoded.jti, exp: decoded.exp };
      next();
    } else {
      return next(authError);
    }
  } catch (error: any) {
    if (error?.message === "jwt expired") {
      return next(new AuthenticationError("Unauthorized access", true));
    }
    return next(authError);
  }
};

export const requireAdminRole: RequestHandler = async (req, res, next) => {
  const authError = new AuthorizationError("Unauthorized access");
  if (!req.role || req.role !== USER_ROLES.ADMIN) return next(authError);
  const isAdmin = await UsersModel.isUserAdmin(req.userId!);
  if (!isAdmin) return next(authError);
  return next();
};
