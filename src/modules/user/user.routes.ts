import { Router } from "express";
import {
  changePasswordController,
  createUserBlogController,
  getUserBlogListController,
  getUserSingleBlogController,
  publishUserBlogController,
  unPublishUserBlogController,
} from "./user.controller";
import validateData from "@middleware/validate.middleware";
import {
  BlogValidationSchema,
  PasswordChangeValidationSchema,
} from "./user.schema";
import { verifyJWTToken } from "@middleware/auth.middleware";

const userRouter = Router();

userRouter.use(verifyJWTToken);

userRouter.post(
  "/password-change",
  validateData(PasswordChangeValidationSchema),
  changePasswordController,
);

userRouter.post(
  "/blogs",
  validateData(BlogValidationSchema),
  createUserBlogController,
);
userRouter.get("/blogs", getUserBlogListController);
userRouter.get("/blogs/:slug", getUserSingleBlogController);

userRouter.patch("/blogs/:slug/publish/", publishUserBlogController);
userRouter.patch("/blogs/:slug/unpublish/", unPublishUserBlogController);

export default userRouter;
