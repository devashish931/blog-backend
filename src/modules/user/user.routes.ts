import { Router } from "express";
import {
  changePasswordController,
  createUserBlogController,
  deleteUserBlogController,
  getMyInfoController,
  getUserBlogListController,
  getUserSingleBlogController,
  publishUserBlogController,
  unPublishUserBlogController,
  updateUserBlogController,
} from "./user.controller";
import validateData from "@middleware/validate.middleware";
import { PasswordChangeValidationSchema } from "./user.schema";
import { verifyJWTToken } from "@middleware/auth.middleware";
import { BlogValidationSchema } from "@modules/blogs/blogs.schema";

const userRouter = Router();

userRouter.use(verifyJWTToken);

userRouter.post(
  "/password-change",
  validateData(PasswordChangeValidationSchema),
  changePasswordController,
);

userRouter.get("/info", getMyInfoController);

userRouter.post(
  "/blogs/create",
  validateData(BlogValidationSchema),
  createUserBlogController,
);

userRouter.patch(
  "/blogs/:slug/update",
  validateData(BlogValidationSchema),
  updateUserBlogController,
);

userRouter.get("/blogs", getUserBlogListController);
userRouter.get("/blogs/:slug", getUserSingleBlogController);
userRouter.delete("/blogs/:slug", deleteUserBlogController);

userRouter.patch("/blogs/:slug/publish/", publishUserBlogController);
userRouter.patch("/blogs/:slug/unpublish/", unPublishUserBlogController);

export default userRouter;
