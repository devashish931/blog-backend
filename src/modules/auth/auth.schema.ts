import { ValidationMessages } from "@shared/constants";
import z from "zod";

export const LoginValidationSchema = z.object({
  email: z
    .email({ error: ValidationMessages.EMAIL_INVALID })
    .min(1, { error: ValidationMessages.EMAIL_REQUIRED }),
  password: z.string().min(1, { error: ValidationMessages.PASSWORD_REQUIRED }),
});

export const RegistrationValidationSchema = z.object({
  name: z
    .string()
    .min(1, { error: ValidationMessages.NAME_REQUIRED })
    .min(3, { error: ValidationMessages.NAME_TOO_SHORT })
    .max(50, { error: ValidationMessages.NAME_TOO_LONG }),
  username: z
    .string()
    .min(1, { error: ValidationMessages.USERNAME_REQUIRED })
    .min(3, { error: ValidationMessages.USERNAME_TOO_SHORT })
    .max(50, { error: ValidationMessages.USERNAME_TOO_SHORT }),
  email: z
    .email({ error: ValidationMessages.EMAIL_INVALID })
    .min(1, { error: ValidationMessages.EMAIL_REQUIRED }),
  password: z
    .string()
    .min(1, { error: ValidationMessages.PASSWORD_REQUIRED })
    .min(8, { error: ValidationMessages.PASSWORD_TOO_SHORT })
    .max(32, { error: ValidationMessages.PASSWORD_TOO_SHORT }),
});
