import { StatusCodes } from "http-status-codes";
import { ErrorTypes } from "../shared/enums";
import { generateErrorFromMongoDBError } from "../shared/utils";
import { ErrorRequestHandler } from "express";
import { MongoError } from "mongodb";
import { AppError, AuthenticationError, ValidationError } from "@shared/error";
import { AppConfigs } from "@configs/env";

export const errorMiddleware: ErrorRequestHandler = (error, req, res, next) => {
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, error);

  let statusCode = StatusCodes.INTERNAL_SERVER_ERROR;

  let responsePayload = {
    success: false,
    message: "Internal Server Error",
    data: {
      isTokenExpired: false as boolean,
      code: ErrorTypes.InternalServerError,
      errors: [] as any[],
    },
  };

  const mongoDBError = generateErrorFromMongoDBError(error as MongoError);

  if (error instanceof AppError) {
    statusCode = error.status;
    responsePayload.message = error.message;
    responsePayload.data.code = error.code;

    if (error instanceof ValidationError) {
      responsePayload.data.errors = error.errors;
    }
    if (error instanceof AuthenticationError) {
      responsePayload.data.isTokenExpired = error?.isTokenExpired;
    }
  } else if (error?.code === "LIMIT_FILE_SIZE") {
    statusCode = StatusCodes.BAD_REQUEST;
    responsePayload.message = "File too large, max 5mb is allowed";
    responsePayload.data.code = ErrorTypes.ValidationError;
  } else if (mongoDBError) {
    statusCode = mongoDBError.status;
    responsePayload.message = mongoDBError.message;
    responsePayload.data.code = mongoDBError.code;
  }

  if (
    AppConfigs.NODE_ENV === "development" &&
    !mongoDBError &&
    error?.code !== "LIMIT_FILE_SIZE" &&
    !(error instanceof AppError)
  ) {
    responsePayload.message = error.message;
    // @ts-ignore
    responsePayload.data.stack = error.stack;
  }
  res.status(statusCode).send(responsePayload);
};
