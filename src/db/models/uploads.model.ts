import { Collections } from "@shared/enums";
import {
  IPendingUpload,
  IPendingUploadMethods,
  IPendingUploadModel,
} from "@shared/types/uploads";
import mongoose, { Schema } from "mongoose";

export const PendingUploadSchema = new Schema<
  IPendingUpload,
  IPendingUploadModel,
  IPendingUploadMethods
>(
  {
    publicId: { type: String, required: true, unique: true },
  },
  { timestamps: true },
);

const PendingUploadModel = mongoose.model(
  Collections.PendingUploads,
  PendingUploadSchema,
);

export default PendingUploadModel;
