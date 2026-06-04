import { IUser, IUserMethods, IUserModel } from "@shared/types/auth";
import { Collections } from "../../shared/enums";
import bcrypt from "bcryptjs";
import mongoose, { Schema } from "mongoose";
import { InternalServerError } from "@shared/error";

export const UserSchema = new Schema<IUser, IUserModel, IUserMethods>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minLength: 3,
      maxLength: 50,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minLength: 3,
      maxLength: 50,
    },
    avatar: {
      type: { publicId: String, url: String, height: Number, width: Number },
    },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
  },
  { timestamps: true },
);

UserSchema.pre("save", async function () {
  const user = this;

  if (user.isModified("password")) {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);
  }
});

UserSchema.methods.isValidPassword = async function (
  password: string,
): Promise<boolean> {
  try {
    return await bcrypt.compare(password, this.password);
  } catch (error) {
    throw new InternalServerError("Error validating password");
  }
};

UserSchema.statics.isUserExists = async function (
  email: string,
): Promise<boolean> {
  try {
    const user = await this.findOne({ email });

    return !!user;
  } catch (error) {
    throw new InternalServerError("Error in checking user uniqueness");
  }
};

const UsersModel = mongoose.model<IUser, IUserModel>(
  Collections.Users,
  UserSchema,
);

export default UsersModel;
