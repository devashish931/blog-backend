import { Model } from "mongoose";

export interface ICategory {
  name: string;
  slug: string;
  isActive: boolean;
  description?: string;
}

export interface ICategoryMethods {}

export interface ICategoryModel extends Model<
  ICategory,
  {},
  ICategoryMethods
> {}
