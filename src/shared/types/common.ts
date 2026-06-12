import { EMAIL_TEMPLATES } from "@shared/constants";

export type TEmailTemplate = keyof typeof EMAIL_TEMPLATES;

export type TQueryOption = { type: "string" | "number" | "boolean" };

export type TDateRangeOption = "week" | "month" | "year" | "older";
export type TSortOption = "newest" | "oldest" | "a-z" | "z-a";

export type TAsset = {
  publicId: string;
  url: string;
  height?: number;
  width?: number;
};
