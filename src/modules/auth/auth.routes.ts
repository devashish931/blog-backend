import express, { Router } from "express";
import validateData from "@middleware/validate.middleware";
import {
  LoginValidationSchema,
  RegistrationValidationSchema,
} from "./auth.schema";
import { login, register } from "./auth.controller";

const authRouter = express.Router();

authRouter.post("/login", validateData(LoginValidationSchema), login);
authRouter.post(
  "/register",
  validateData(RegistrationValidationSchema),
  register,
);

export default authRouter;
