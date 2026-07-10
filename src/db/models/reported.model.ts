import { Collections, REPORTED_STATUS } from "../../shared/enums";
import mongoose, { Schema } from "mongoose";
import { IReported } from "@shared/types/reported";
import { Types } from "mongoose";

export const ReportedSchema = new Schema<IReported>(
  {
    reporterId: {
      type: Types.ObjectId,
      ref: Collections.Users,
      required: true,
    },
    target: {
      type: String,
      enum: [Collections.Users, Collections.Blogs],
      required: true,
    },
    reason: {
      type: String,
      required: true,
      minLength: 3,
    },
    targetId: {
      type: Types.ObjectId,
      required: true,
    },
    status: {
      type: String,
      enum: REPORTED_STATUS,
    },
  },
  { timestamps: true },
);

ReportedSchema.index({ title: 1 });

const ReportedModel = mongoose.model(Collections.Reported, ReportedSchema);

export default ReportedModel;
