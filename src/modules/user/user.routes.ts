import { Router } from "express";
import {
  changePasswordController,
  getMyInfoController,
  getMyStatsController,
  getReportedUserListController,
  getUserInfoController,
  reportUserController,
  updateMyInfoController,
  userListController,
} from "./user.controller";
import validateData from "@middleware/validate.middleware";
import {
  PasswordChangeValidationSchema,
  UserUpdateValidationSchema,
} from "./user.schema";
import { ReportedValidationSchema } from "@modules/blogs/blogs.schema";
import { verifyJWTToken } from "@middleware/auth.middleware";

const userRouter = Router();

userRouter.patch(
  "/password",
  validateData(PasswordChangeValidationSchema),
  changePasswordController,
);

userRouter.get("/", getMyInfoController);
userRouter.get("/stats", getMyStatsController);
userRouter.patch(
  "/",
  validateData(UserUpdateValidationSchema),
  updateMyInfoController,
);

export const adminUserRouter = Router();

adminUserRouter.get("/", userListController);
adminUserRouter.get("/reported", getReportedUserListController);

export const userPublicRouter = Router();

userPublicRouter.get("/:username", getUserInfoController);
userPublicRouter.patch(
  "/:username/report",
  verifyJWTToken,
  validateData(ReportedValidationSchema),
  reportUserController,
);

export default userRouter;
