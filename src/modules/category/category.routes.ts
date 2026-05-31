import { Router } from "express";
import {
  createCategoryController,
  getCategoryListController,
} from "./category.controller";
import validateData from "@middleware/validate.middleware";
import { CategoryValidationSchema } from "./category.schema";
import { verifyJWTToken } from "@middleware/auth.middleware";

const categoriesRouter = Router();

categoriesRouter.get("/", getCategoryListController);

categoriesRouter.use(verifyJWTToken);
categoriesRouter.post(
  "/",
  validateData(CategoryValidationSchema),
  createCategoryController,
);

export default categoriesRouter;
