import { BLOG_STATUS, Collections } from "../../shared/enums";
import mongoose, { Schema } from "mongoose";

export const BlogSchema = new Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  slug: { type: String, required: true },
  status: {
    type: String,
    enum: { values: Object.values(BLOG_STATUS) },
    default: BLOG_STATUS.DRAFT,
    required: true,
    index: true,
  },
  publishedAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: Collections.Users,
    required: true,
  },
});

const BlogsModel = mongoose.model(Collections.Blogs, BlogSchema);

export default BlogsModel;
