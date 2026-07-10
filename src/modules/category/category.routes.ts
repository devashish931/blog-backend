import { Router } from "express";
import {
  activateCategoryController,
  createCategoryController,
  deactivateCategoryController,
  deleteCategoryController,
  getCategoryListController,
  getSingleCategoryController,
  updateCategoryController,
} from "./category.controller";
import validateData from "@middleware/validate.middleware";
import { CategoryValidationSchema } from "./category.schema";

export const categoriesPublicRouter = Router();

categoriesPublicRouter.get("/", getCategoryListController);
categoriesPublicRouter.get("/:slug", getSingleCategoryController);

export const categoriesAdminRouter = Router();

categoriesAdminRouter.post(
  "/",
  validateData(CategoryValidationSchema),
  createCategoryController,
);

categoriesAdminRouter.patch(
  "/:slug",
  validateData(CategoryValidationSchema),
  updateCategoryController,
);

categoriesAdminRouter.patch("/:slug/activate", activateCategoryController);

categoriesAdminRouter.patch("/:slug/deactivate", deactivateCategoryController);

categoriesAdminRouter.delete("/:slug", deleteCategoryController);
