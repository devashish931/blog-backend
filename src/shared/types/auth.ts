import { RequestHandler } from "express";

export type TRegisterInput = {
  name: string;
  username: string;
  email: string;
  password: string;
};

export type TLoginInput = {
  email: string;
  password: string;
};

export interface IUser {
  email: string;
  password: string;
  name: string;
  username: string;
  createdAt: Date;
}

export interface IUserMethods {
  isValidPassword: (password: string) => Promise<boolean>;
}
