import express, { Router } from "express";
import validateData from "@middleware/validate.middleware";
import {
  LoginValidationSchema,
  OtpSendValidationSchema,
  OtpVerifyValidationSchema,
  RegistrationValidationSchema,
} from "./auth.schema";
import {
  loginController,
  OTPSendController,
  registerController,
} from "./auth.controller";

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

export default authRouter;
