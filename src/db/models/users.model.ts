import { IUser, IUserMethods, IUserModel } from "@shared/types/auth";
import { Collections, USER_ROLES } from "../../shared/enums";
import bcrypt from "bcryptjs";
import mongoose, { Schema, Types } from "mongoose";
import { InternalServerError } from "@shared/error";
import crypto from "crypto";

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
    role: {
      type: String,
      enum: { values: Object.values(USER_ROLES) },
      required: true,
      default: USER_ROLES.USER,
    },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    bookmarks: [{ type: Types.ObjectId, ref: Collections.Blogs }],
    refreshTokenHash: { type: String },
  },
  { timestamps: true },
);

UserSchema.pre("save", async function () {
  const user = this;

  if (user.isModified("password")) {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);
  }
  if (user.refreshTokenHash && user.isModified("refreshTokenHash")) {
    user.refreshTokenHash = crypto
      .createHash("sha256")
      .update(user.refreshTokenHash)
      .digest("hex");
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

UserSchema.methods.isValidRefreshToken = async function (
  refreshToken: string,
): Promise<boolean> {
  if (!this.refreshTokenHash) return false;
  try {
    const hash = crypto.createHash("sha256").update(refreshToken).digest("hex");
    return hash === this.refreshTokenHash;
  } catch (error) {
    throw new InternalServerError("Error validating refresh token");
  }
};

UserSchema.statics.isUserEmailExists = async function (
  email: string,
): Promise<boolean> {
  try {
    if (!email) return false;
    const user = await this.findOne({ email });

    return !!user;
  } catch (error) {
    throw new InternalServerError("Error in checking user uniqueness");
  }
};

UserSchema.statics.isUsernameExists = async function (
  username: string,
): Promise<boolean> {
  try {
    if (!username) return false;
    const user = await this.findOne({ username });

    return !!user;
  } catch (error) {
    throw new InternalServerError("Error in checking user uniqueness");
  }
};

UserSchema.statics.isUserAdmin = async function (
  userId: string,
): Promise<boolean> {
  try {
    if (!userId) return false;
    const user = await this.findOne({ _id: userId, role: USER_ROLES.ADMIN });

    return !!user;
  } catch (error) {
    throw new InternalServerError("Error in checking if user is admin");
  }
};

const UsersModel = mongoose.model<IUser, IUserModel>(
  Collections.Users,
  UserSchema,
);

export default UsersModel;
