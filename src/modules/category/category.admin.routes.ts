import { Router } from "express";
import { createCategoryController } from "./category.controller";
import validateData from "@middleware/validate.middleware";
import { CategoryValidationSchema } from "./category.schema";

const categoryAdminRouter = Router();

categoryAdminRouter.post(
  "/",
  validateData(CategoryValidationSchema),
  createCategoryController,
);

export default categoryAdminRouter;
