import { UserValidationMessages, Validations } from "@shared/constants";
import z from "zod";

export const PasswordChangeValidationSchema = z
  .object({
    currentPassword: z
      .string()
      .nonempty({ error: UserValidationMessages.CURRENT_PASSWORD_REQUIRED }),
    newPassword: Validations.password,
    confirmNewPassword: z.string().nonempty({
      error: UserValidationMessages.CONFIRM_NEW_PASSWORD_REQUIRED,
    }),
  })
  .refine(
    ({ newPassword, confirmNewPassword }) => newPassword === confirmNewPassword,
    {
      error: UserValidationMessages.CONFIRM_NEW_PASSWORD_MISMATCH,
      path: ["confirmNewPassword"],
    },
  );

export const UserUpdateValidationSchema = z.object({
  name: z
    .string()
    .nonempty({ error: UserValidationMessages.NAME_REQUIRED })
    .min(3, { error: UserValidationMessages.NAME_TOO_SHORT })
    .max(50, { error: UserValidationMessages.NAME_TOO_LONG }),
  username: z
    .string()
    .nonempty({ error: UserValidationMessages.USERNAME_REQUIRED })
    .min(3, { error: UserValidationMessages.USERNAME_TOO_SHORT })
    .max(50, { error: UserValidationMessages.USERNAME_TOO_LONG }),
  avatar: z
    .object({
      publicId: z
        .string()
        .nonempty({ error: UserValidationMessages.AVATAR_PUBLIC_ID_REQUIRED }),
      url: z
        .url({ error: UserValidationMessages.AVATAR_URL_INVALID })
        .nonempty({ error: UserValidationMessages.AVATAR_URL_REQUIRED }),
      height: z
        .number()
        .positive({ error: UserValidationMessages.AVATAR_HEIGHT_INVALID }),
      width: z
        .number()
        .positive({ error: UserValidationMessages.AVATAR_WIDTH_INVALID }),
    })
    .optional(),
});
