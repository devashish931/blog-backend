export enum Collections {
  Users = "users",
  Blogs = "blogs",
  Categories = "categories",
  PendingUploads = "pending_uploads",
  Reported = "reported",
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

export enum REPORTED_STATUS {
  PENDING = "pending",
  REVIEWED = "reviewed",
  REJECTED = "rejected",
}

export enum USER_ROLES {
  USER = "user",
  ADMIN = "admin",
}

export enum COOKIE_KEYS {
  ACCESS_TOKEN = "ACCESS_TOKEN",
  REFRESH_TOKEN = "REFRESH_TOKEN",
}
