import { TLoginInput, TOTPSendInput, TRegisterInput } from "@shared/types/auth";
import { ErrorTypes } from "../../shared/enums";
import UsersModel from "@db/models/auth.model";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "@configs/env";
import { StatusCodes } from "http-status-codes";
import { generateNumericOTP } from "@shared/utils";
import { redisClient } from "@db/connection";
import { sendEmailVerificationOTP } from "@shared/mailService";

export const registerService = async (data: TRegisterInput) => {
  try {
    const otpFromRedis = await redisClient.get(data.email!);
    console.log("otp", data.email, otpFromRedis, data.otp);

    if (data?.otp !== otpFromRedis) {
      throw {
        status: StatusCodes.BAD_REQUEST,
        code: ErrorTypes.ValidationError,
        message: "Incorrect OTP",
      };
    }
    const user = new UsersModel(data);
    await user.save();
    await redisClient.del(data.email!);
  } catch (error: any) {
    if (error?.status) throw error;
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
    token = jwt.sign({ userId: _id, email: safeUserData.email }, JWT_SECRET, {
      expiresIn: "1h",
    });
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
    const { email } = data || {};
    const isUserExists = await UsersModel.isUserExists(email);
    if (isUserExists) {
      throw {
        status: StatusCodes.CONFLICT,
        code: ErrorTypes.ConflictError,
        message: "User already exists",
      };
    }
    const otp = generateNumericOTP();
    await redisClient.set(email, otp, {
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
