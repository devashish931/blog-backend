import { BLOG_STATUS } from "@shared/enums";
import { Types } from "mongoose";
import { TImage } from "./common";

export interface IBlog {
  title: string;
  description: string;
  content: string;
  slug: string;
  status: BLOG_STATUS;
  coverImage: TImage;
  category: Types.ObjectId;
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
}
