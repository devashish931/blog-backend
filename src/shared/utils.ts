import { StatusCodes } from "http-status-codes";
import { ErrorTypes } from "./enums";

export const generateErrorFromMongoDBError = (
  error: any,
): { status: number; code: ErrorTypes; message: string } | null => {
  const errorCode = error?.description?.code || null;

  if (errorCode && errorCode === 11000) {
    const errorKeyValue = error?.description?.keyValue || null;

    const fields = Object.keys(errorKeyValue || {});
    return {
      status: StatusCodes.CONFLICT,
      code: ErrorTypes.ConflictError,
      message: `The ${fields[0]} is already in use.`,
    };
  }
  return null;
};

export const sanitizeQuery = (query: object) => {
  const entries = Object.entries(query);
  const sanitizedQueries: Record<string, any> = {};

  entries.forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      sanitizedQueries[key] = value;
    }
  });
  return sanitizedQueries;
};
