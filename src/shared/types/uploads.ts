import { Model } from "mongoose";

export interface IPendingUpload {
  publicId: string;
}

export interface IPendingUploadMethods {}

export interface IPendingUploadModel extends Model<
  IPendingUpload,
  {},
  IPendingUploadMethods
> {}
