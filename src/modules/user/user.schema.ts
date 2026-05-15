import {
  BlogValidationMessages,
  UserValidationMessages,
} from "@shared/constants";
import z from "zod";

export const BlogValidationSchema = z.object({
  title: z
    .string()
    .min(1, { error: BlogValidationMessages.TITLE_REQUIRED })
    .min(8, { error: BlogValidationMessages.TITLE_TOO_SHORT }),
  content: z
    .string()
    .min(1, { error: BlogValidationMessages.CONTENT_REQUIRED })
    .min(20, { error: BlogValidationMessages.CONTENT_TOO_SHORT }),
});

export const PasswordChangeValidationSchema = z.object({
  currentPassword: z
    .string()
    .min(1, { error: UserValidationMessages.CURRENT_PASSWORD_REQUIRED }),
  newPassword: z
    .string()
    .min(1, { error: UserValidationMessages.NEW_PASSWORD_REQUIRED })
    .min(8, { error: UserValidationMessages.NEW_PASSWORD_TOO_SHORT })
    .max(32, { error: UserValidationMessages.NEW_PASSWORD_TOO_LONG }),
});
