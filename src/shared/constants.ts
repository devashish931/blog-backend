export const UserValidationMessages = {
  EMAIL_REQUIRED: "Email is required",
  EMAIL_INVALID: "Please enter a valid email address",
  PASSWORD_REQUIRED: "password is required",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters",
  PASSWORD_TOO_LONG: "Password must be at less than or equal to 32 character",
  USERNAME_REQUIRED: "Username is required",
  USERNAME_TOO_SHORT: "Username must be at least 3 characters",
  USERNAME_TOO_LONG: "Username must be at less than or equal to 32 character",
  NAME_REQUIRED: "Name is required",
  NAME_TOO_SHORT: "Name must be at least 3 characters",
  NAME_TOO_LONG: "Name must be at less than or equal to 32 character",
} as const;

export const BlogValidationMessages = {
  TITLE_REQUIRED: "Title is required",
  TITLE_TOO_SHORT: "Title must be at least 8 characters",
  CONTENT_REQUIRED: "Content is required",
  CONTENT_TOO_SHORT: "Content must be at least 20 characters",
} as const;
