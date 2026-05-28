import { Router } from "express";
import {
  changePasswordController,
  getMyInfoController,
} from "./user.controller";
import validateData from "@middleware/validate.middleware";
import { PasswordChangeValidationSchema } from "./user.schema";
import { verifyJWTToken } from "@middleware/auth.middleware";

const userRouter = Router();

userRouter.use(verifyJWTToken);

userRouter.patch(
  "/password",
  validateData(PasswordChangeValidationSchema),
  changePasswordController,
);

userRouter.get("/", getMyInfoController);

export default userRouter;
