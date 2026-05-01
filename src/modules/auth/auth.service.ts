import { TLoginInput, TRegisterInput } from '@shared/types/auth';
import { ErrorTypes } from '../../shared/enums';
import UsersModel from '@db/models/auth.model';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '@configs/env';
import { StatusCodes } from 'http-status-codes';

export const registerService = async (data: TRegisterInput) => {
  try {
    const user = new UsersModel(data);
    await user.save();
  } catch (error) {
    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: 'Error registering user',
      description: error,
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
      message: 'Email or password is invalid',
    };
  }

  const { password, _id, ...safeUserData } = user.toObject();
  let token;
  try {
    token = jwt.sign({ userId: _id, email: safeUserData.email }, JWT_SECRET, {
      expiresIn: '1h',
    });
  } catch (error) {
    throw {
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: ErrorTypes.InternalServerError,
      message: 'Internal Server Error',
    };
  }

  return { ...safeUserData, token };
};
