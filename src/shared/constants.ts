import z from "zod";

export const UserValidationMessages = {
  EMAIL_REQUIRED: "Email is required",
  EMAIL_INVALID: "Please enter a valid email address",
  PASSWORD_REQUIRED: "password is required",
  CONFIRM_PASSWORD_REQUIRED: "Confirm password is required",
  PASSWORD_MISMATCH: "Passwords doesn't match",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters",
  PASSWORD_TOO_LONG: "Password must be at less than or equal to 32 character",
  PASSWORD_NO_UPPERCASE_LETTER:
    "Password must contain at least one uppercase letter",
  PASSWORD_NO_LOWERCASE_LETTER:
    "Password must contain at least one lowercase letter",
  PASSWORD_NO_NUMBER: "Password must contain at least one number",
  PASSWORD_NO_SPECIAL_LETTER:
    "Password must contain at least one special character",
  USERNAME_REQUIRED: "Username is required",
  USERNAME_TOO_SHORT: "Username must be at least 3 characters",
  USERNAME_TOO_LONG: "Username must be at less than or equal to 32 character",
  NAME_REQUIRED: "Name is required",
  NAME_TOO_SHORT: "Name must be at least 3 characters",
  NAME_TOO_LONG: "Name must be at less than or equal to 32 character",
  OTP_REQUIRED: "OTP is required",
  OTP_INCORRECT_LENGTH: "OTP must be of 4 digits",
  CURRENT_PASSWORD_REQUIRED: "Current Password is required",
  NEW_PASSWORD_REQUIRED: "New Password is required",
  NEW_PASSWORD_TOO_SHORT: "New Password must be at least 8 characters",
  NEW_PASSWORD_TOO_LONG:
    "New Password must be at less than or equal to 32 character",
  CONFIRM_NEW_PASSWORD_REQUIRED: "Confirm password is required",
  CONFIRM_NEW_PASSWORD_MISMATCH:
    "Confirm password doesn't match with New password",
  AVATAR_PUBLIC_ID_REQUIRED: "Invalid avatar object: publicId is required",
  AVATAR_URL_REQUIRED: "Invalid avatar object: url is required",
  AVATAR_URL_INVALID: "Invalid avatar object: url is invalid",
  AVATAR_HEIGHT_INVALID: "Invalid avatar object: height is invalid",
  AVATAR_WIDTH_INVALID: "Invalid avatar object: width is invalid",
} as const;

export const BlogValidationMessages = {
  TITLE_REQUIRED: "Title is required",
  TITLE_TOO_SHORT: "Title must be at least 8 characters",
  TITLE_TOO_LONG: "Title can be at most 160 characters",
  CONTENT_REQUIRED: "Content is required",
  CONTENT_TOO_SHORT: "Content must be at least 20 characters",
  DESCRIPTION_REQUIRED: "Description is required",
  DESCRIPTION_TOO_SHORT: "Description must be at least 20 characters",
  DESCRIPTION_TOO_LONG: "Description can be at most 300 characters",
  CATEGORY_REQUIRED: "Category is required",
  COVER_IMAGE_REQUIRED: "Cover image is required",
  COVER_IMAGE_PUBLIC_ID_REQUIRED:
    "Invalid cover image object: publicId is required",
  COVER_IMAGE_URL_REQUIRED: "Invalid cover image object: url is required",
  COVER_IMAGE_URL_INVALID: "Invalid cover image object: url is invalid",
  COVER_IMAGE_HEIGHT_INVALID: "Invalid cover image object: height is invalid",
  COVER_IMAGE_WIDTH_INVALID: "Invalid cover image object: width is invalid",
  TAGS_REQUIRED: "At least one tag is required",
} as const;

export const CategoryValidationMessages = {
  NAME_REQUIRED: "Title is required",
  NAME_TOO_SHORT: "Title must be at least 3 characters",
  COLOR_REQUIRED: "Color is required",
  COLOR_TOO_SHORT: "Color must be at least 3 characters",
  SLUG_TOO_SHORT: "Slug must be at least 3 characters",
  SLUG_INVALID: "slug is invalid",
  DESCRIPTION_REQUIRED: "Content is required",
  DESCRIPTION_TOO_SHORT: "Content must be at least 20 characters",
} as const;

export const OTP_PURPOSE = {
  EmailVerification: "email_verification",
  PasswordReset: "password_reset",
} as const;

export const EMAIL_TEMPLATES = {
  VERIFY: {
    subject: "Verify your account",
    text: "Hi {{name}}, your verification code is: {{code}}. It expires in 5 minutes.",
  },
  RESET: {
    subject: "Reset your password",
    text: "Hi {{name}}, use the link {{link}} to reset your password. If you didn't request this, please report.",
  },
};

export const MongoDB_ERROR_CODES = [11000];

export const Validations = {
  password: z
    .string()
    .nonempty({ error: UserValidationMessages.PASSWORD_REQUIRED })
    .min(8, { error: UserValidationMessages.PASSWORD_TOO_SHORT })
    .regex(/[A-Z]/, {
      error: UserValidationMessages.PASSWORD_NO_UPPERCASE_LETTER,
    })
    .regex(/[a-z]/, {
      error: UserValidationMessages.PASSWORD_NO_LOWERCASE_LETTER,
    })
    .regex(/[0-9]/, { error: UserValidationMessages.PASSWORD_NO_NUMBER })
    .regex(/[^a-zA-Z0-9]/, {
      error: UserValidationMessages.PASSWORD_NO_SPECIAL_LETTER,
    })
    .max(32, { error: UserValidationMessages.PASSWORD_TOO_LONG }),
};

export const ReportedValidationMessages = {
  REASON_REQUIRED: "Reason is required",
  REASON_TOO_SHORT: "Reason must be at least 3 characters",
} as const;
