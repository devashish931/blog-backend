import { TLoginInput, TRegisterInput } from "@shared/types";
import { ErrorTypes } from "../../shared/enums";
import UsersModel from "@db/models/auth.model";


export const registerUser = async (data: TRegisterInput) => {
  try {
    const user = new UsersModel(data);
    await user.save();
  } catch (error) {
    throw {
      status: 500,
      code: ErrorTypes.InternalServerError,
      message: "Error registering user",
      description: error,
    };
  }
};

export const loginUser = async (data: TLoginInput) => {
  const user = await UsersModel.findOne({ email: data.email });
  const isPasswordValid = user ? await user.isValidPassword(data.password) : false;

  if (!user || !isPasswordValid) {
    throw {
      status: 400,
      code: ErrorTypes.AuthenticationError,
      message: "Invalid email or password",
    };
  }

  const { password, _id, ...safeUserData } = user.toObject();
  return safeUserData;
};
