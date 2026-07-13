import { IBlog } from "@shared/types/blog";
import { BLOG_STATUS, Collections } from "../../shared/enums";
import mongoose, { Schema, Types } from "mongoose";

export const BlogSchema = new Schema<IBlog>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minLength: 3,
      maxLength: 160,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minLength: 20,
      maxLength: 300,
    },
    content: { type: String, required: true, trim: true, minLength: 20 },
    coverImage: {
      type: { publicId: String, url: String, height: Number, width: Number },
    },
    slug: { type: String, required: true, unique: true, trim: true },
    status: {
      type: String,
      enum: { values: Object.values(BLOG_STATUS) },
      default: BLOG_STATUS.DRAFT,
      required: true,
      index: true,
    },
    publishedAt: { type: Date, default: null },
    createdBy: {
      type: Types.ObjectId,
      ref: Collections.Users,
      required: true,
    },
    updatedBy: {
      type: Types.ObjectId,
      ref: Collections.Users,
    },
    category: {
      type: Types.ObjectId,
      ref: Collections.Categories,
      required: true,
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

BlogSchema.index({ title: 1 });

const BlogsModel = mongoose.model(Collections.Blogs, BlogSchema);

export default BlogsModel;
