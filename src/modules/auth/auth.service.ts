import { TLoginInput, TOTPSendInput, TRegisterInput } from "@shared/types/auth";
import { ErrorTypes } from "../../shared/enums";
import UsersModel from "@db/models/users.model";
import jwt from "jsonwebtoken";
import { AppConfigs } from "@configs/env";
import { StatusCodes } from "http-status-codes";
import { generateNumericOTP, getRemainingTimeInSeconds } from "@shared/utils";
import { redisClient } from "@db/connection";
import { sendEmailVerificationOTP } from "@shared/mailService";
import { MongoDB_ERROR_CODES, OTP_PURPOSE } from "@shared/constants";
import crypto from "crypto";

export const registerService = async (data: TRegisterInput) => {
  try {
    const otpFromRedis = await redisClient.get(
      `${data?.email}:${OTP_PURPOSE.EmailVerification}`,
    );

    if (data?.otp !== otpFromRedis) {
      throw {
        status: StatusCodes.BAD_REQUEST,
        code: ErrorTypes.ValidationError,
        message: "Incorrect OTP",
      };
    }
    const user = new UsersModel(data);

    await user.save();
    await redisClient.del(`${data?.email}:${OTP_PURPOSE.EmailVerification}`);
  } catch (error: any) {
    if (error?.status || MongoDB_ERROR_CODES.includes(error?.code)) throw error;

    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: "Error registering user",
    };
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
    throw {
      status: StatusCodes.UNAUTHORIZED,
      code: ErrorTypes.AuthenticationError,
      message: "Email or password is invalid",
    };
  }

  const { password, _id, ...safeUserData } = user.toObject();
  let token;
  try {
    token = jwt.sign(
      { userId: _id, email: safeUserData.email, jti: crypto.randomUUID() },
      AppConfigs.JWT_SECRET,
      {
        expiresIn: "1h",
      },
    );
  } catch (error) {
    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: "Internal Server Error",
    };
  }

  return { ...safeUserData, token };
};

export const OTPSendService = async (data: TOTPSendInput) => {
  try {
    const { email, purpose } = data || {};

    const isUserExists = await UsersModel.isUserExists(email);
    if (purpose === "email_verification" && isUserExists) {
      throw {
        status: StatusCodes.CONFLICT,
        code: ErrorTypes.ConflictError,
        message: "User already exists",
      };
    } else if (purpose === "password_reset" && !isUserExists) {
      return {
        status: StatusCodes.NOT_FOUND,
        code: ErrorTypes.NotFoundError,
        message: "User does not exist",
      };
    }
    const otp = generateNumericOTP();

    await redisClient.set(`${email}:${purpose}`, otp, {
      expiration: { type: "EX", value: 300 },
    });
    await sendEmailVerificationOTP(email, otp);
    return null;
  } catch (error: any) {
    if (error?.status) throw error;

    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: "Error sending OTP",
    };
  }
};

export const logoutService = async (
  jwtData: { jti: string; exp: number } | null,
) => {
  if (!jwtData) {
    throw {
      success: false,
      status: StatusCodes.BAD_REQUEST,
      code: ErrorTypes.ValidationError,
      message: "Logout failed: Invalid token",
    };
  }

  try {
    const { jti, exp } = jwtData;
    await redisClient.set(`jwtBlacklist:${jti}`, "1", {
      expiration: {
        value: getRemainingTimeInSeconds(exp),
        type: "EX",
      },
    });
  } catch (error) {
    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: "Internal Server Error",
    };
  }
};
