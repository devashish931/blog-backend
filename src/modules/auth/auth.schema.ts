import { OTP_PURPOSE, UserValidationMessages } from "@shared/constants";
import z from "zod";

export const LoginValidationSchema = z.object({
  email: z
    .string()
    .trim()
    .nonempty({ error: UserValidationMessages.EMAIL_REQUIRED })
    .pipe(z.email({ error: UserValidationMessages.EMAIL_INVALID })),
  password: z
    .string()
    .min(1, { error: UserValidationMessages.PASSWORD_REQUIRED }),
});

export const RegistrationValidationSchema = z
  .object({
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
    email: z
      .string()
      .trim()
      .nonempty({ error: UserValidationMessages.EMAIL_REQUIRED })
      .pipe(z.email({ error: UserValidationMessages.EMAIL_INVALID })),
    otp: z
      .string()
      .nonempty({ error: UserValidationMessages.OTP_REQUIRED })
      .length(4, { error: UserValidationMessages.OTP_INCORRECT_LENGTH }),
    password: z
      .string()
      .nonempty({ error: UserValidationMessages.PASSWORD_REQUIRED })
      .min(8, { error: UserValidationMessages.PASSWORD_TOO_SHORT })
      .max(32, { error: UserValidationMessages.PASSWORD_TOO_LONG }),
    confirmPassword: z
      .string()
      .nonempty({ error: UserValidationMessages.CONFIRM_PASSWORD_REQUIRED }),
  })
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    error: UserValidationMessages.PASSWORD_MISMATCH,
    path: ["confirmPassword"],
  });

export const OtpSendValidationSchema = z.object({
  email: z
    .email({ error: UserValidationMessages.EMAIL_INVALID })
    .min(1, { error: UserValidationMessages.EMAIL_REQUIRED }),
  purpose: z.enum(Object.values(OTP_PURPOSE)),
});

export const OtpVerifyValidationSchema = z.object({
  email: z
    .email({ error: UserValidationMessages.EMAIL_INVALID })
    .min(1, { error: UserValidationMessages.EMAIL_REQUIRED }),
  otp: z
    .string()
    .min(1, { error: UserValidationMessages.OTP_REQUIRED })
    .length(4, { error: UserValidationMessages.OTP_INCORRECT_LENGTH }),
  purpose: z.enum(Object.values(OTP_PURPOSE)),
});
