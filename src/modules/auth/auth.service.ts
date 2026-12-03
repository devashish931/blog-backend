import {
  TAccessTokenRefreshInput,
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
    if (data?.email) {
      const isUserEmailExists = await UsersModel.isUserEmailExists(data.email);

      if (isUserEmailExists)
        throw new ConflictError(
          "An account with this email address already exists.",
        );
    }

    if (data?.username) {
      const isUsernameExists = await UsersModel.isUsernameExists(data.username);

      if (isUsernameExists)
        throw new ConflictError("This username is already taken.");
    }
    const otpFromRedis = await redisClient.get(
      `${data?.email}:${OTP_PURPOSE.EmailVerification}`,
    );

    if (data?.otp !== otpFromRedis) {
      throw new ValidationError(
        "The verification code is invalid or has expired.",
        [],
      );
    }
    const user = new UsersModel(data);

    await user.save();
    await redisClient.del(`${data?.email}:${OTP_PURPOSE.EmailVerification}`);
  } catch (error: any) {
    if (error instanceof AppError || MongoDB_ERROR_CODES.includes(error?.code))
      throw error;
    throw new InternalServerError(
      "Unable to create your account. Please try again later.",
    );
  }
};

export const loginService = async (data: TLoginInput) => {
  const user = await UsersModel.findOne(
    { email: data.email },
    { _bookmarks: 0, refreshTokenHash: 0, __v: 0 },
  );
  const isPasswordValid = user
    ? await user.isValidPassword(data.password)
    : false;

  if (!user || !isPasswordValid) {
    throw new ValidationError("Email or password is invalid", []);
  }

  const { password, _id, ...safeUserData } = user.toObject();

  const accessToken = jwt.sign(
    {
      userId: _id,
      email: safeUserData.email,
      role: safeUserData.role,
      jti: crypto.randomUUID(),
    },
    AppConfigs.JWT_SECRET,
    {
      expiresIn: "7min",
    },
  );

  const refreshToken = jwt.sign(
    { userId: _id, jti: crypto.randomUUID() },
    AppConfigs.JWT_SECRET,
    {
      expiresIn: "7D",
    },
  );

  user.refreshTokenHash = refreshToken;
  await user.save();

  return { ...safeUserData, accessToken, refreshToken };
};

export const OTPSendService = async (data: TOTPSendInput) => {
  const { email, purpose } = data || {};

  const isUserExists = await UsersModel.isUserEmailExists(email);
  if (purpose === OTP_PURPOSE.EmailVerification && isUserExists) {
    throw new ConflictError("User already exists");
  } else if (purpose === "password_reset" && !isUserExists) {
    throw new NotFoundError("User does not exist");
  }
  const otp = generateNumericOTP();

  await redisClient.set(`${email}:${purpose}`, otp, {
    expiration: { type: "EX", value: 300 },
  });
  await sendEmailVerificationOTP(email, { code: otp });
  return {};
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

export const accessTokenRefreshService = async (
  data: TAccessTokenRefreshInput,
) => {
  const { refreshToken } = data || {};

  let userId;

  try {
    const jwtData = jwt.verify(refreshToken, AppConfigs.JWT_SECRET) as {
      userId: string;
    };
    userId = jwtData?.userId;
  } catch (error) {
    throw new AuthenticationError("UnAuthorized access");
  }

  const user = await UsersModel.findById(userId);
  if (!user) throw new AuthenticationError("Associated user doesn't found");
  const isValidToken = await user.isValidRefreshToken(refreshToken);

  if (!isValidToken) {
    throw new AuthenticationError(`Refresh token is invalid: ${refreshToken}`);
  }

  const { _id, email, role } = user?.toObject();
  const accessToken = jwt.sign(
    { userId: _id, email, role, jti: crypto.randomUUID() },
    AppConfigs.JWT_SECRET,
    {
      expiresIn: "7min",
    },
  );

  const newRefreshToken = jwt.sign(
    { userId: _id, jti: crypto.randomUUID() },
    AppConfigs.JWT_SECRET,
    {
      expiresIn: "7D",
    },
  );

  user.refreshTokenHash = newRefreshToken;
  await user.save();

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
};

export const logoutService = async (
  userId: string,
  jwtData: { jti: string; exp: number } | null,
) => {
  if (!jwtData || !userId) {
    throw new AuthenticationError("Logout failed: Invalid token");
  }

  await UsersModel.findByIdAndUpdate(userId, { refreshTokenHash: null });

  const { jti, exp } = jwtData;
  await redisClient.set(`jwtBlacklist:${jti}`, "1", {
    expiration: {
      value: getRemainingTimeInSeconds(exp),
      type: "EX",
    },
  });
};
