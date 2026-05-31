import { AppConfigs } from "@configs/env";
import { redisClient } from "@db/connection";
import { ErrorTypes } from "@shared/enums";
import { AuthenticationError } from "@shared/error";
import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import jwt from "jsonwebtoken";

export const logger: RequestHandler = async (req, res, next) => {
  const url = req.url;
  console.log("URL", url);
  next();
};
