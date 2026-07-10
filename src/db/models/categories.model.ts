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
      trim: true,
      minLength: 3,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minLength: 3,
    },
    color: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      minLength: 20,
    },
    isActive: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  { timestamps: true },
);

CategorySchema.index({ name: 1 });
const CategoryModel = mongoose.model(Collections.Categories, CategorySchema);

export default CategoryModel;
