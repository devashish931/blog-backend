import { Router } from "express";
import { verifyJWTToken, requireAdminRole } from "@middleware/auth.middleware";
import { categoriesAdminRouter } from "@modules/category/category.routes";
import { adminBlogsRouter } from "@modules/blogs/blogs.routes";
import { adminUserRouter } from "@modules/user/user.routes";
import { getAdminStatsController } from "./admin.controllers";

const adminRouter = Router();

adminRouter.use(verifyJWTToken, requireAdminRole);

adminRouter.use("/categories", categoriesAdminRouter);
adminRouter.use("/blogs", adminBlogsRouter);
adminRouter.use("/users", adminUserRouter);
adminRouter.get("/stats", getAdminStatsController);

export default adminRouter;
