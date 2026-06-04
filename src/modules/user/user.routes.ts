import { Router } from "express";
import {
  changePasswordController,
  getMyInfoController,
  getMyStatsController,
  updateMyInfoController,
} from "./user.controller";
import validateData from "@middleware/validate.middleware";
import {
  PasswordChangeValidationSchema,
  UserUpdateValidationSchema,
} from "./user.schema";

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

export default userRouter;
