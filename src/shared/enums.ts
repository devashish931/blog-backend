export enum Collections {
  Users = "users",
  Blogs = "blogs",
  Categories = "categories",
  PendingUploads = "pending_uploads",
}

export enum ErrorTypes {
  ValidationError = "VALIDATION_ERROR",
  AuthenticationError = "AUTHENTICATION_ERROR",
  AuthorizationError = "AUTHORIZATION_ERROR",
  NotFoundError = "NOT_FOUND_ERROR",
  InternalServerError = "INTERNAL_SERVER_ERROR",
  ConflictError = "CONFLICT_ERROR",
}

export enum BLOG_STATUS {
  DRAFT = "DRAFT",
  PUBLISHED = "PUBLISHED",
  ARCHIVED = "ARCHIVED",
}

export enum USER_ROLES {
  USER = "user",
  ADMIN = "admin",
}
