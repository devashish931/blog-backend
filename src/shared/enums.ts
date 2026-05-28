export enum Collections {
  Users = "users",
  Blogs = "blogs",
  Categories = "categories",
}

export enum ErrorTypes {
  MissingFieldError = "MISSING_FIELD_ERROR",
  ValidationError = "VALIDATION_ERROR",
  AuthenticationError = "AUTHENTICATION_ERROR",
  NotFoundError = "NOT_FOUND_ERROR",
  InternalServerError = "INTERNAL_SERVER_ERROR",
  ConflictError = "CONFLICT_ERROR",
}

export enum BLOG_STATUS {
  DRAFT = "DRAFT",
  PUBLISHED = "PUBLISHED",
  ARCHIVED = "ARCHIVED",
}
