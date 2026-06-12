import { StatusCodes } from "http-status-codes";
import { ErrorTypes } from "./enums";

export class AppError extends Error {
  constructor(
    public status: StatusCodes,
    public code: ErrorTypes,
    message: string,
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class ValidationError extends AppError {
  public errors: any[];
  constructor(message: string, errors: any[]) {
    super(StatusCodes.BAD_REQUEST, ErrorTypes.ValidationError, message);
    this.errors = errors || [];
  }
}

export class AuthenticationError extends AppError {
  public isTokenExpired: boolean;
  constructor(message: string, isTokenExpired?: boolean) {
    super(StatusCodes.UNAUTHORIZED, ErrorTypes.AuthenticationError, message);
    this.isTokenExpired = !!isTokenExpired;
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string) {
    super(StatusCodes.FORBIDDEN, ErrorTypes.AuthorizationError, message);
  }
}

export class InternalServerError extends AppError {
  constructor(message: string) {
    super(
      StatusCodes.INTERNAL_SERVER_ERROR,
      ErrorTypes.InternalServerError,
      message,
    );
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(StatusCodes.NOT_FOUND, ErrorTypes.NotFoundError, message);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(StatusCodes.CONFLICT, ErrorTypes.ConflictError, message);
  }
}
