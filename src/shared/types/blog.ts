import { BLOG_STATUS } from "@shared/enums";
import { type ObjectId } from "mongoose";

export interface IBlog {
  title: string;
  content: string;
  slug: string;
  status: BLOG_STATUS;
  category: ObjectId;
  publishedAt: string | null;
  createdAt: string;
  createdBy: ObjectId;
  updatedBy: ObjectId;
}

export interface IBlogBody {
  title: string;
  content: string;
  category: string;
}
