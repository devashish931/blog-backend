import { UserValidationMessages } from "@shared/constants";
import z from "zod";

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
