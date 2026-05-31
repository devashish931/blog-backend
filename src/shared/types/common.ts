import { EMAIL_TEMPLATES } from "@shared/constants";

export type TEmailTemplate = keyof typeof EMAIL_TEMPLATES;

export type TQueryOption = { type: "string" | "number" | "boolean" };
