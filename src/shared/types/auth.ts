import { OTP_PURPOSE } from "@shared/constants";
import { Model, Types } from "mongoose";
import { TAsset } from "./common";
import { USER_ROLES } from "@shared/enums";

export type TLoginInput = {
  email: string;
  password: string;
};

export interface IUser {
  email: string;
  password: string;
  refreshTokenHash?: string;
  name: string;
  avatar?: TAsset;
  username: string;
  createdAt: Date;
  role: USER_ROLES;
  bookmarks: Types.ObjectId[];
}

export interface IUserResponse extends Omit<
  IUser,
  "password" | "refreshTokenHash" | "bookmarks" | "role"
> {
  bookmarks: string[];
  role?: USER_ROLES;
}

export interface IUserMethods {
  isValidPassword: (password: string) => Promise<boolean>;
  isValidRefreshToken: (refreshToken: string) => Promise<boolean>;
}

export interface IUserModel extends Model<IUser, {}, IUserMethods> {
  isUserEmailExists(email: string): Promise<boolean>;
  isUsernameExists(username: string): Promise<boolean>;
  isUserAdmin(userId: string): Promise<boolean>;
}

export type TRegisterInput = Partial<IUser> & { otp: string };

export type TOTPPurpose = (typeof OTP_PURPOSE)[keyof typeof OTP_PURPOSE];

export type TOTPSendInput = Pick<IUser, "email"> & { purpose: TOTPPurpose };
export type TForgotPasswordInput = Pick<IUser, "email">;
export type TOTPVerifyInput = Pick<IUser, "email"> & { otp: string };
export type TResetPasswordInput = {
  newPassword: string;
  confirmNewPassword: string;
  token: string;
};
export type TAccessTokenRefreshInput = {
  refreshToken: string;
};
