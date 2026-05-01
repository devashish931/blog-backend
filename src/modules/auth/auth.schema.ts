import { UserValidationMessages } from "@shared/constants";
import z from "zod";

export const LoginValidationSchema = z.object({
  email: z
    .email({ error: UserValidationMessages.EMAIL_INVALID })
    .min(1, { error: UserValidationMessages.EMAIL_REQUIRED }),
  password: z
    .string()
    .min(1, { error: UserValidationMessages.PASSWORD_REQUIRED }),
});

export const RegistrationValidationSchema = z.object({
  name: z
    .string()
    .min(1, { error: UserValidationMessages.NAME_REQUIRED })
    .min(3, { error: UserValidationMessages.NAME_TOO_SHORT })
    .max(50, { error: UserValidationMessages.NAME_TOO_LONG }),
  username: z
    .string()
    .min(1, { error: UserValidationMessages.USERNAME_REQUIRED })
    .min(3, { error: UserValidationMessages.USERNAME_TOO_SHORT })
    .max(50, { error: UserValidationMessages.USERNAME_TOO_SHORT }),
  email: z
    .email({ error: UserValidationMessages.EMAIL_INVALID })
    .min(1, { error: UserValidationMessages.EMAIL_REQUIRED }),
  password: z
    .string()
    .min(1, { error: UserValidationMessages.PASSWORD_REQUIRED })
    .min(8, { error: UserValidationMessages.PASSWORD_TOO_SHORT })
    .max(32, { error: UserValidationMessages.PASSWORD_TOO_SHORT }),
});
