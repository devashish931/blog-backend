import { Router } from "express";
import { verifyJWTToken, requireAdminRole } from "@middleware/auth.middleware";
import { categoriesAdminRouter } from "@modules/category/category.routes";

const adminRouter = Router();

adminRouter.use(verifyJWTToken, requireAdminRole);

adminRouter.use("/categories", categoriesAdminRouter);

export default adminRouter;
