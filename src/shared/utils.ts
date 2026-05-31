import { StatusCodes } from "http-status-codes";
import { ErrorTypes } from "./enums";
import crypto from "crypto";
import { ConflictError } from "./error";
import { TQueryOption } from "./types/common";

export const generateErrorFromMongoDBError = (
  error: any,
): { status: number; code: ErrorTypes; message: string } | null => {
  const errorCode = error?.description?.code || error?.code || null;

  if (errorCode && errorCode === 11000) {
    const errorKeyValue =
      error?.description?.keyValue || error?.keyPattern || null;

    const fields = Object.keys(errorKeyValue || {});

    throw new ConflictError(`The ${fields[0]} is already in use`);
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

export const sanitizeQuery = (
  query: Record<string, any>,
  allowedOptions: Record<string, TQueryOption> = {},
) => {
  const commonOptions = {
    page: { type: "number" },
    search: { type: "string" },
    sort: { type: "string" },
    limit: { type: "number" },
  } as const;
  const sanitizedQueries: Record<string, any> = {};

  const allAllowedOptions: Record<string, TQueryOption> = {
    ...commonOptions,
    ...(allowedOptions ?? {}),
  };

  Object.entries(query).forEach(([key, value]) => {
    const optionData = allAllowedOptions[key];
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
  return Math.max(futureTimestamp - currentTime, 1);
};

export const parseSortString = (sort: string): Record<string, 1 | -1> => {
  const desc = sort.startsWith("-");
  return { [sort.replace(/^-/, "")]: desc ? -1 : 1 };
};
