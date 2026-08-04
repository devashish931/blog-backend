import { BLOG_STATUS } from "@shared/enums";
import { Types } from "mongoose";
import { TAsset } from "./common";

export interface IBlog {
  title: string;
  description: string;
  content: string;
  slug: string;
  status: BLOG_STATUS;
  coverImage: TAsset;
  category: Types.ObjectId;
  tags: string[];
  publishedAt: string | null;
  createdAt: string;
  createdBy: Types.ObjectId;
  updatedBy: Types.ObjectId;
}

export interface IBlogBody {
  title: string;
  content: string;
  description: string;
  category: string;
  tags: string[];
}

export type TBlogContext =
  | { mode: "public" }
  | { mode: "user"; userId: string }
  | { mode: "admin" };
