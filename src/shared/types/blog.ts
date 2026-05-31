import { BLOG_STATUS } from "@shared/enums";
import { Types } from "mongoose";

export interface IBlog {
  title: string;
  content: string;
  slug: string;
  status: BLOG_STATUS;
  category: Types.ObjectId;
  publishedAt: string | null;
  createdAt: string;
  createdBy: Types.ObjectId;
  updatedBy: Types.ObjectId;
}

export interface IBlogBody {
  title: string;
  content: string;
  category: string;
}
