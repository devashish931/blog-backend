import { OTP_PURPOSE } from "@shared/constants";
import { Model } from "mongoose";
import { TImage } from "./common";

export type TLoginInput = {
  email: string;
  password: string;
};

export interface IUser {
  email: string;
  password: string;
  name: string;
  avatar?: TImage;
  username: string;
  createdAt: Date;
}

export interface IUserMethods {
  isValidPassword: (password: string) => Promise<boolean>;
}

export interface IUserModel extends Model<IUser, {}, IUserMethods> {
  isUserExists(email: string): Promise<boolean>;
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
