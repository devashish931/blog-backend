import { COOKIE_KEYS, ErrorTypes } from "./enums";
import crypto from "crypto";
import { ConflictError, ValidationError } from "./error";
import { TDateRangeOption, TQueryOption, TSortOption } from "./types/common";
import CategoryModel from "@db/models/categories.model";
import { AppConfigs } from "@configs/env";
import { Response } from "express";
import { nanoid } from "nanoid";
import slugify from "slugify";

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

const parseSortValue = (option: TSortOption, textField: string) => {
  switch (option) {
    case "newest":
      return { createdAt: -1 };
    case "oldest":
      return { createdAt: 1 };
    case "a-z":
      return { [textField]: 1 };
    case "z-a":
      return { [textField]: -1 };
    default:
      return { createdAt: -1 };
  }
};

const parseDateRangeValue = (option: TDateRangeOption) => {
  const now = new Date();
  const startDate = new Date();

  switch (option) {
    case "week": {
      const dayOfWeek = now.getDay();
      startDate.setDate(now.getDate() - dayOfWeek);
      startDate.setHours(0, 0, 0, 0); // Reset to midnight

      return { $lte: now, $gte: startDate };
    }
    case "month":
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
      console.log("start date", startDate.toDateString());

      return { $lte: now, $gte: startDate };
    case "year":
      startDate.setMonth(0, 1);
      startDate.setHours(0, 0, 0, 0);
      return { $lte: now, $gte: startDate };
    case "older":
      startDate.setFullYear(now.getFullYear() - 1);
      return { $lt: startDate };
    default:
      return { $lte: now };
  }
};

export const sanitizeQuery = (
  query: Record<string, any>,
  allowedOptions: Record<string, TQueryOption> = {},
  sortTextField: string = "createdAt",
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

    // Express can parse a query param as an array if sent like ?sort[]=title
    const resolvedValue = Array.isArray(value) ? value[0] : value;

    const { isValid, value: _value } = getParsedValidValue(
      resolvedValue,
      optionData.type,
    );
    if (isValid) {
      if (key === "sort") {
        sanitizedQueries[key] = parseSortValue(_value, sortTextField);
      }
      if (key === "dateRange") {
        sanitizedQueries[key] = parseDateRangeValue(_value);
      } else {
        sanitizedQueries[key] = _value;
      }
    }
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
  const field = sort.replace(/^-/, "").trim();
  if (!field) return { createdAt: -1 };
  return { [field]: desc ? -1 : 1 };
};

export const resolveCategoryId = async (category: string) => {
  if (!category) throw new ValidationError("Category is required", []);
  const categoryDoc = await CategoryModel.findOne({ slug: category });
  if (!categoryDoc)
    throw new ValidationError("Selected category is invalid", []);
  return categoryDoc?._id;
};

export const setAuthTokens = (
  res: Response,
  { accessToken, refreshToken }: { accessToken: string; refreshToken: string },
): void => {
  const isProduction = AppConfigs.NODE_ENV === "production";

  const cookieDomain = AppConfigs.COOKIE_DOMAIN;
  res.cookie(COOKIE_KEYS.ACCESS_TOKEN, accessToken, {
    httpOnly: true,
    secure: isProduction,
    ...(isProduction && cookieDomain ? { domain: cookieDomain } : {}),
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 60 * 1000,
  });

  res.cookie(COOKIE_KEYS.REFRESH_TOKEN, refreshToken, {
    httpOnly: true,
    secure: isProduction,
    domain: AppConfigs.COOKIE_DOMAIN || undefined,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const generateSlug = (name: string, makeUnique = false): string => {
  const normalizedName = name.replace(/\//g, " ").trim();
  const suffix = makeUnique ? `-${nanoid(6)}` : "";

  return slugify(`${normalizedName}${suffix}`, {
    lower: true,
    strict: true,
    trim: true,
  });
};
