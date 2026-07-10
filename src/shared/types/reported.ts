import { BLOG_STATUS, Collections, REPORTED_STATUS } from "@shared/enums";
import { Types } from "mongoose";

export interface IReported {
  reporterId: Types.ObjectId;
  target: Collections.Blogs | Collections.Users;
  targetId: Types.ObjectId;
  reason: string;
  status: REPORTED_STATUS;
}

export interface IReportedBody {
  reason: string;
}
