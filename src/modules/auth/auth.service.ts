import {
  TForgotPasswordInput,
  TLoginInput,
  TOTPSendInput,
  TRegisterInput,
  TResetPasswordInput,
} from "@shared/types/auth";
import UsersModel from "@db/models/users.model";
import jwt from "jsonwebtoken";
import { AppConfigs } from "@configs/env";
import { generateNumericOTP, getRemainingTimeInSeconds } from "@shared/utils";
import { redisClient } from "@db/connection";
import {
  sendEmailVerificationOTP,
  sendPasswordResetLink,
} from "@shared/mailService";
import { MongoDB_ERROR_CODES, OTP_PURPOSE } from "@shared/constants";
import crypto from "crypto";
import {
  AppError,
  AuthenticationError,
  ConflictError,
  InternalServerError,
  NotFoundError,
  ValidationError,
} from "@shared/error";

export const registerService = async (data: TRegisterInput) => {
  try {
    const otpFromRedis = await redisClient.get(
      `${data?.email}:${OTP_PURPOSE.EmailVerification}`,
    );

    if (data?.otp !== otpFromRedis) {
      throw new ValidationError("Incorrect OTP", []);
    }
    const user = new UsersModel(data);

    await user.save();
    await redisClient.del(`${data?.email}:${OTP_PURPOSE.EmailVerification}`);
  } catch (error: any) {
    if (error instanceof AppError || MongoDB_ERROR_CODES.includes(error?.code))
      throw error;
    throw new InternalServerError("Error registering user");
  }
};

export const loginService = async (data: TLoginInput) => {
  const user = await UsersModel.findOne(
    { email: data.email },
    { _id: 1, email: 1, name: 1, username: 1, password: 1 },
  );
  const isPasswordValid = user
    ? await user.isValidPassword(data.password)
    : false;

  if (!user || !isPasswordValid) {
    throw new AuthenticationError("Email or password is invalid");
  }

  const { password, _id, ...safeUserData } = user.toObject();
  let token;

  token = jwt.sign(
    { userId: _id, email: safeUserData.email, jti: crypto.randomUUID() },
    AppConfigs.JWT_SECRET,
    {
      expiresIn: "1h",
    },
  );

  return { ...safeUserData, token };
};

export const OTPSendService = async (data: TOTPSendInput) => {
  const { email, purpose } = data || {};

  const isUserExists = await UsersModel.isUserExists(email);
  if (purpose === OTP_PURPOSE.EmailVerification && isUserExists) {
    throw new ConflictError("User already exists");
  } else if (purpose === "password_reset" && !isUserExists) {
    throw new NotFoundError("User does not exist");
  }
  const otp = generateNumericOTP();

  await redisClient.set(`${email}:${purpose}`, otp, {
    expiration: { type: "EX", value: 300 },
  });
  await sendEmailVerificationOTP(email, otp);
  return { otp };
};

export const forgotPasswordService = async (data: TForgotPasswordInput) => {
  const { email } = data || {};

  const user = await UsersModel.findOne({ email });
  const responseData: any = {};
  if (user) {
    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    await redisClient.set(
      `${OTP_PURPOSE.PasswordReset}:${hashedToken}`,
      user?._id.toString(),
      {
        expiration: { type: "EX", value: 1800 },
      },
    );
    const resetLink = `${AppConfigs.APP_URL}/auth/reset-password?token=${rawToken}`;
    responseData.resetLink = resetLink;
    await sendPasswordResetLink(email, { name: user?.name, link: resetLink });
  }
  return responseData;
};

export const resetPasswordService = async (data: TResetPasswordInput) => {
  const { newPassword, token } = data || {};
  console.log("token", token);

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  const userId = await redisClient.get(
    `${OTP_PURPOSE.PasswordReset}:${hashedToken}`,
  );

  if (!userId) {
    throw new ValidationError("Token is invalid or has expired.", []);
  }

  const user = await UsersModel.findById(userId);
  if (user) {
    user.password = newPassword;
    user?.save();
    await redisClient.del(`${OTP_PURPOSE.PasswordReset}:${hashedToken}`);
  }

  return {};
};

export const logoutService = async (
  jwtData: { jti: string; exp: number } | null,
) => {
  if (!jwtData) {
    throw new ValidationError("Logout failed: Invalid token", []);
  }

  const { jti, exp } = jwtData;
  await redisClient.set(`jwtBlacklist:${jti}`, "1", {
    expiration: {
      value: getRemainingTimeInSeconds(exp),
      type: "EX",
    },
  });
};
