import express, { Router } from "express";
import validateData from "@middleware/validate.middleware";
import {
  LoginValidationSchema,
  OtpSendValidationSchema,
  RegistrationValidationSchema,
} from "./auth.schema";
import {
  loginController,
  logoutController,
  OTPSendController,
  registerController,
} from "./auth.controller";
import { verifyJWTToken } from "@middleware/auth.middleware";

const authRouter = express.Router();

authRouter.post("/login", validateData(LoginValidationSchema), loginController);
authRouter.post(
  "/register",
  validateData(RegistrationValidationSchema),
  registerController,
);
authRouter.post(
  "/register/otp/send",
  validateData(OtpSendValidationSchema),
  OTPSendController,
);

authRouter.post("/logout", verifyJWTToken, logoutController);

export default authRouter;
