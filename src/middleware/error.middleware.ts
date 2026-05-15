import { StatusCodes } from "http-status-codes";
import { ErrorTypes } from "../shared/enums";
import { generateErrorFromMongoDBError } from "../shared/utils";
import { ErrorRequestHandler } from "express";
import { MongoError } from "mongodb";

export const errorMiddleware: ErrorRequestHandler = (error, req, res, next) => {
  console.error(
    `error in ${req.originalUrl} => ${JSON.stringify(error, null, 2)}`,
  );

  const errorObject = {
    success: false,
    message: error.message || "Internal Server Error",
    data: {
      code: error.code || ErrorTypes.InternalServerError,
      errors: error.errors || [],
    },
  };
  let errorStatus = error.status || StatusCodes.INTERNAL_SERVER_ERROR;

  const mongoDBError = generateErrorFromMongoDBError(error as MongoError);

  if (mongoDBError) {
    errorObject.data = {
      ...errorObject.data,
      code: mongoDBError.code,
    };
    errorObject.message = mongoDBError.message;
    errorStatus = mongoDBError.status;
  }

  res.status(errorStatus).send(errorObject);
};
