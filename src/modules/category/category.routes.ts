import { Router } from "express";
import {
  createCategoryController,
  getCategoryListController,
} from "./category.controller";
import validateData from "@middleware/validate.middleware";
import { CategoryValidationSchema } from "./category.schema";

export const categoriesPublicRouter = Router();

categoriesPublicRouter.get("/", getCategoryListController);

export const categoriesAdminRouter = Router();

categoriesAdminRouter.post(
  "/",
  validateData(CategoryValidationSchema),
  createCategoryController,
);
