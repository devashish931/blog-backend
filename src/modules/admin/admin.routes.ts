import { categoriesAdminRouter } from "@modules/category/category.routes";
import { Router } from "express";

const adminRouter = Router();

adminRouter.use("/categories", categoriesAdminRouter);

export default adminRouter;
