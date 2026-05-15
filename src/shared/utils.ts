import { StatusCodes } from "http-status-codes";
import { ErrorTypes } from "./enums";
import crypto from "crypto";

export const generateErrorFromMongoDBError = (
  error: any,
): { status: number; code: ErrorTypes; message: string } | null => {
  const errorCode = error?.description?.code || error?.code || null;

  if (errorCode && errorCode === 11000) {
    const errorKeyValue =
      error?.description?.keyValue || error?.keyPattern || null;

    const fields = Object.keys(errorKeyValue || {});
    return {
      status: StatusCodes.CONFLICT,
      code: ErrorTypes.ConflictError,
      message: `The ${fields[0]} is already in use.`,
    };
  }
  return null;
};

const getParsedValidValue = (
  value: any,
  type: "string" | "number" | "boolean",
) => {
  switch (type) {
    case "string": {
      // Ensure we have a string before calling .trim()
      const isValid = typeof value === "string";
      return { isValid, value: isValid ? value.trim() : value };
    }
    case "number": {
      // Use Number() to catch both strings "10" and actual numbers 10
      // Ensure value isn't an empty string, as Number('') is 0 (can be misleading)
      const num = Number(value);
      const isValid = value !== "" && !isNaN(num);
      return { isValid, value: isValid ? Math.abs(num) : value };
    }
    case "boolean": {
      // Handle actual booleans AND string versions "true"/"false"
      if (typeof value === "boolean") return { isValid: true, value };
      const isValid = value === "true" || value === "false";
      return { isValid, value: isValid ? value === "true" : value };
    }
  }
};

export const sanitizeQuery = (query: Record<string, any>) => {
  const sanitizedQueries: Record<string, any> = {};

  // ISSUE: Allowed query fields are hardcoded to blog-specific params (status, createdBy, etc.).
  // This makes sanitizeQuery non-reusable. Consider accepting the allowedOptions map
  // as a parameter so it can work across different resource types.
  const allowedOptions: Record<
    string,
    { type: "string" | "number" | "boolean" }
  > = {
    status: { type: "string" },
    page: { type: "number" },
    // ISSUE: sort is passed through as a raw string and used directly in BlogsModel.find().sort(sort).
    // Accepting arbitrary sort values from query params is a potential injection risk.
    // Validate against a whitelist of allowed sort fields.
    sort: { type: "string" },
    limit: { type: "number" },
    createdBy: { type: "string" },
  };

  Object.entries(query).forEach(([key, value]) => {
    const optionData = allowedOptions[key];
    if (!optionData || value == null) return;

    const { isValid, value: _value } = getParsedValidValue(
      value,
      optionData.type,
    );
    if (isValid) sanitizedQueries[key] = _value;
  });

  return sanitizedQueries;
};

export const generateNumericOTP = (length: number = 4): string => {
  if (length < 1) throw new Error("Length must be at least 1");

  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length) - 1;

  const otp = crypto.randomInt(min, max + 1);

  return otp.toString();
};

export const checkIfEnvVarsDefined = (envs: Record<string, any>) => {
  let areAllDefined: boolean = true;
  const undefinedVariables: string[] = [];
  Object.entries(envs).forEach(([key, value]) => {
    if (value === "" || value === undefined) {
      areAllDefined = false;
      undefinedVariables.push(key);
    }
  });
  return {
    areAllDefined,
    undefinedVariables,
  };
};

export const getRemainingTimeInSeconds = (futureTimestamp: number): number => {
  const currentTime = Math.floor(Date.now() / 1000);
  return Math.max(futureTimestamp - currentTime, 0);
};
