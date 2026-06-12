import express from "express";
import validateData from "@middleware/validate.middleware";
import {
  AccessTokenResetValidationSchema,
  ForgotPasswordValidationSchema,
  LoginValidationSchema,
  OtpSendValidationSchema,
  PasswordResetValidationSchema,
  RegistrationValidationSchema,
} from "./auth.schema";
import {
  accessTokenRefreshController,
  forgotPasswordController,
  loginController,
  logoutController,
  OTPSendController,
  registerController,
  resetPasswordController,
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
  "/register/otp",
  validateData(OtpSendValidationSchema),
  OTPSendController,
);

authRouter.post(
  "/forgot-password",
  validateData(ForgotPasswordValidationSchema),
  forgotPasswordController,
);

authRouter.post(
  "/reset-password",
  validateData(PasswordResetValidationSchema),
  resetPasswordController,
);

authRouter.post(
  "/refresh-token",
  validateData(AccessTokenResetValidationSchema),
  accessTokenRefreshController,
);

authRouter.post("/logout", verifyJWTToken, logoutController);

export default authRouter;
