import { Collections } from "@shared/enums";
import {
  ICategory,
  ICategoryMethods,
  ICategoryModel,
} from "@shared/types/category";
import mongoose, { Schema } from "mongoose";

export const CategorySchema = new Schema<
  ICategory,
  ICategoryModel,
  ICategoryMethods
>(
  {
    name: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
    },
    isActive: {
      type: Boolean,
      required: true,
    },
  },
  { timestamps: true },
);

CategorySchema.index({ name: 1 });
const CategoryModel = mongoose.model(Collections.Categories, CategorySchema);

export default CategoryModel;
