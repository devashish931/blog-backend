import { AppConfigs } from "@configs/env";
import UsersModel from "@db/models/users.model";
import { loginService } from "@modules/auth/auth.service";
import { buildLoginUser, buildRegisterUser } from "./factories/user.factory";
import jwt from "jsonwebtoken";

export const ensureTestUser = async () => {
  const user = buildRegisterUser({});

  const existingUser = await UsersModel.exists({ email: user.email });
  if (!existingUser) {
    await UsersModel.create(user);
  }
};

export const createAuthToken = async () => {
  await ensureTestUser();
  return (await loginService(buildLoginUser({}))).accessToken;
};

export const createAuthHeader = async () => {
  const token = await createAuthToken();
  return `Bearer ${token}`;
};

export const createExpiredAuthToken = () => {
  return jwt.sign({ userId: "expired-user-id" }, AppConfigs.JWT_SECRET, {
    expiresIn: "-1s",
  });
};
